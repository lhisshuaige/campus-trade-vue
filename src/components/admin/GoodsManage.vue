<template>
  <div>
    <el-card shadow="never" class="filter-card">
      <div class="toolbar">
        <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 130px">
          <el-option label="已下架" :value="0" />
          <el-option label="在售" :value="1" />
          <el-option label="已售出" :value="2" />
        </el-select>
        <el-select v-model="query.categoryId" placeholder="全部分类" clearable style="width: 150px">
          <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-input v-model="query.keyword" placeholder="标题关键字" clearable style="width: 180px" @keyup.enter="search" />
        <el-input v-model="query.userId" placeholder="卖家ID" clearable style="width: 120px" @keyup.enter="search" />
        <el-button type="primary" @click="search">查询</el-button>
      </div>
    </el-card>

    <el-table v-loading="loading" :data="list">
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column label="商品" min-width="240">
        <template #default="{ row }">
          <div class="cell-goods">
            <img :src="imgSrc(row.imgUrl)" alt="" />
            <span>{{ row.title }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="价格" width="110">
        <template #default="{ row }">￥{{ money(row.price) }}</template>
      </el-table-column>
      <el-table-column label="分类" width="110">
        <template #default="{ row }">{{ categoryName(row.categoryId) }}</template>
      </el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="goodsStatus(row.status).type" size="small">
            {{ goodsStatus(row.status).text }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="collectCount" label="收藏" width="70" />
      <el-table-column prop="viewCount" label="浏览" width="70" />
      <el-table-column prop="createTime" label="发布时间" width="170" />
      <el-table-column label="操作" width="120">
        <template #default="{ row }">
          <el-button
            size="small"
            :disabled="row.status === 2"
            :type="row.status === 1 ? 'danger' : 'primary'"
            @click="changeStatus(row)"
          >
            {{ row.status === 1 ? '强制下架' : '上架' }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <div v-if="total > 0" class="pager">
      <el-pagination
        background
        layout="prev, pager, next, total"
        :total="total"
        :page-size="query.pageSize"
        :current-page="query.pageNum"
        @current-change="onPageChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminGoodsPage, adminChangeGoodsStatus, getAllCategories } from '../../api'
import { money, imgSrc } from '../../utils'
import { goodsStatus } from '../../utils/constants'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const categories = ref([])
const query = reactive({ pageNum: 1, pageSize: 10, status: null, categoryId: null, keyword: '', userId: '' })

function categoryName(id) {
  return categories.value.find((c) => c.id === id)?.name || '-'
}

async function load() {
  loading.value = true
  try {
    const params = { pageNum: query.pageNum, pageSize: query.pageSize }
    if (query.status !== null && query.status !== '') params.status = query.status
    if (query.categoryId) params.categoryId = query.categoryId
    if (query.keyword) params.keyword = query.keyword
    if (query.userId) params.userId = query.userId
    const page = await adminGoodsPage(params)
    list.value = page?.records || []
    total.value = Number(page?.total) || 0
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    loading.value = false
  }
}

function search() {
  query.pageNum = 1
  load()
}

function onPageChange(p) {
  query.pageNum = p
  load()
}

async function changeStatus(row) {
  const newStatus = row.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(
      `确认${newStatus === 1 ? '上架' : '下架'}商品「${row.title}」吗？`,
      '提示',
      { type: 'warning' }
    )
  } catch (e) {
    return
  }
  try {
    await adminChangeGoodsStatus(row.id, newStatus)
    ElMessage.success('操作成功')
    load()
  } catch (e) {
    // ignore
  }
}

onMounted(async () => {
  categories.value = (await getAllCategories().catch(() => [])) || []
  load()
})
</script>

<style scoped>
.filter-card {
  margin-bottom: 16px;
}

.toolbar {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.cell-goods {
  display: flex;
  align-items: center;
  gap: 10px;
}

.cell-goods img {
  width: 44px;
  height: 44px;
  object-fit: cover;
  border-radius: 6px;
  background: #eef1f5;
}
</style>
