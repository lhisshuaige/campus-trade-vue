<template>
  <div>
    <div class="head-row">
      <h2 class="page-title">我的商品</h2>
      <el-button type="primary" @click="$router.push('/publish')">+ 发布新商品</el-button>
    </div>

    <el-table v-loading="loading" :data="list">
      <el-table-column label="商品" min-width="260">
        <template #default="{ row }">
          <div class="cell-goods clickable" title="点击查看商品详情" @click="openDetail(row.id)">
            <img :src="imgSrc(row.imgUrl)" alt="" />
            <span>{{ row.title }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="价格" width="120">
        <template #default="{ row }">￥{{ money(row.price) }}</template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="goodsStatus(row.status).type" size="small">
            {{ goodsStatus(row.status).text }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="发布时间" width="180" />
      <el-table-column label="操作" width="230">
        <template #default="{ row }">
          <el-button v-if="row.status === 1" size="small" @click="changeStatus(row, 0)">
            下架
          </el-button>
          <el-button v-else size="small" @click="changeStatus(row, 1)">上架</el-button>
          <el-button size="small" @click="$router.push('/publish?id=' + row.id)">编辑</el-button>
          <el-button size="small" type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div v-if="total > 0" class="pager">
      <el-pagination
        background
        layout="prev, pager, next, total"
        :total="total"
        :page-size="pageSize"
        :current-page="pageNum"
        @current-change="onPageChange"
      />
    </div>

    <GoodsDetail v-model:visible="detailVisible" :goods-id="detailId" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMyGoods, changeGoodsStatus, deleteGoods } from '../api'
import { money, imgSrc } from '../utils'
import { goodsStatus } from '../utils/constants'
import GoodsDetail from '../components/GoodsDetail.vue'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = 10
const detailVisible = ref(false)
const detailId = ref(null)

function openDetail(id) {
  detailId.value = id
  detailVisible.value = true
}

async function load() {
  loading.value = true
  try {
    const page = await getMyGoods({ pageNum: pageNum.value, pageSize })
    list.value = page.records || []
    total.value = Number(page.total) || 0
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    loading.value = false
  }
}

function onPageChange(p) {
  pageNum.value = p
  load()
}

async function changeStatus(row, status) {
  try {
    await changeGoodsStatus(row.id, status)
    ElMessage.success(status === 1 ? '已上架' : '已下架')
    load()
  } catch (e) {
    // ignore
  }
}

async function remove(row) {
  try {
    await ElMessageBox.confirm('确认删除该商品吗？删除后不可恢复', '提示', { type: 'warning' })
  } catch (e) {
    return
  }
  try {
    await deleteGoods(row.id)
    ElMessage.success('已删除')
    load()
  } catch (e) {
    // ignore
  }
}

onMounted(load)
</script>

<style scoped>
.head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
