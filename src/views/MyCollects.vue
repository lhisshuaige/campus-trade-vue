<template>
  <div>
    <h2 class="page-title">我的收藏</h2>

    <el-table v-loading="loading" :data="list">
      <el-table-column label="商品" min-width="260">
        <template #default="{ row }">
          <div class="cell-goods clickable" title="点击查看商品详情" @click="openDetail(row.goodsId)">
            <img :src="imgSrc(row.imgUrl)" alt="" />
            <span>{{ row.goodsName }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="价格" width="120">
        <template #default="{ row }">￥{{ money(row.price) }}</template>
      </el-table-column>
      <el-table-column prop="createTime" label="收藏时间" width="180" />
      <el-table-column label="操作" width="180">
        <template #default="{ row }">
          <el-button size="small" @click="openDetail(row.goodsId)">查看</el-button>
          <el-button size="small" type="danger" @click="cancel(row)">取消收藏</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="!loading && !list.length" description="还没有收藏商品" />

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
import { getCollectList, cancelCollect } from '../api'
import { money, imgSrc } from '../utils'
import GoodsDetail from '../components/GoodsDetail.vue'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = 10
const detailVisible = ref(false)
const detailId = ref(null)

async function load() {
  loading.value = true
  try {
    const page = await getCollectList({ pageNum: pageNum.value, pageSize })
    list.value = page?.records || []
    total.value = Number(page?.total) || 0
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

async function cancel(row) {
  try {
    await ElMessageBox.confirm('确认取消收藏该商品吗？', '提示', { type: 'warning' })
  } catch (e) {
    return
  }
  try {
    await cancelCollect(row.goodsId)
    ElMessage.success('已取消收藏')
    load()
  } catch (e) {
    // ignore
  }
}

function openDetail(id) {
  detailId.value = id
  detailVisible.value = true
}

onMounted(load)
</script>

<style scoped>
/* 标题荧光条与导航键同色：收藏=薰衣草 */
.page-title { --title-hl: #cfc4ff; }
</style>
