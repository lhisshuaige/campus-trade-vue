<template>
  <div>
    <el-card shadow="never" class="filter-card">
      <div class="toolbar">
        <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 140px">
          <el-option label="待卖家确认" :value="0" />
          <el-option label="卖家已确认" :value="1" />
          <el-option label="已完成" :value="2" />
          <el-option label="已取消" :value="3" />
        </el-select>
        <el-input v-model="query.orderNo" placeholder="订单号（精确）" clearable style="width: 180px" @keyup.enter="search" />
        <el-input v-model="query.buyerId" placeholder="买家ID" clearable style="width: 110px" @keyup.enter="search" />
        <el-input v-model="query.sellerId" placeholder="卖家ID" clearable style="width: 110px" @keyup.enter="search" />
        <el-button type="primary" @click="search">查询</el-button>
      </div>
    </el-card>

    <el-table v-loading="loading" :data="list">
      <el-table-column prop="orderNo" label="订单号" width="180" />
      <el-table-column label="商品" min-width="220">
        <template #default="{ row }">
          <div class="cell-goods">
            <img :src="imgSrc(row.goodsImage)" alt="" />
            <span>{{ row.goodsTitle || '商品已删除' }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="买家" width="130">
        <template #default="{ row }">{{ row.buyerNickname || '用户' + row.buyerId }}</template>
      </el-table-column>
      <el-table-column label="卖家" width="130">
        <template #default="{ row }">{{ row.sellerNickname || '用户' + row.sellerId }}</template>
      </el-table-column>
      <el-table-column label="成交价" width="110">
        <template #default="{ row }">￥{{ money(row.price) }}</template>
      </el-table-column>
      <el-table-column label="状态" width="110">
        <template #default="{ row }">
          <el-tag :type="orderStatusType(row.status)" size="small">
            {{ orderStatus(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="下单时间" width="170" />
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
import { adminOrderPage } from '../../api'
import { money, imgSrc } from '../../utils'
import { orderStatus, orderStatusType } from '../../utils/constants'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, status: null, orderNo: '', buyerId: '', sellerId: '' })

async function load() {
  loading.value = true
  try {
    const params = { pageNum: query.pageNum, pageSize: query.pageSize }
    if (query.status !== null && query.status !== '') params.status = query.status
    if (query.orderNo) params.orderNo = query.orderNo
    if (query.buyerId) params.buyerId = query.buyerId
    if (query.sellerId) params.sellerId = query.sellerId
    const page = await adminOrderPage(params)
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

onMounted(load)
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
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 6px;
  background: #eef1f5;
}
</style>
