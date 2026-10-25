<template>
  <div>
    <h2 class="page-title">管理看板</h2>

    <el-tabs v-model="tab">
      <!-- ==================== 数据概览 ==================== -->
      <el-tab-pane label="数据概览" name="overview">
        <el-row :gutter="16" class="stat-cards">
          <el-col v-for="c in cards" :key="c.label" :xs="12" :sm="8" :md="4">
            <el-card shadow="never" class="stat-card">
              <div class="stat-num">{{ c.value }}</div>
              <div class="stat-label">{{ c.label }}</div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :xs="24" :md="12">
            <el-card shadow="never">
              <div class="chart-title">各分类商品数量</div>
              <Chart :option="categoryOption" />
            </el-card>
          </el-col>
          <el-col :xs="24" :md="12">
            <el-card shadow="never">
              <div class="chart-title">商品状态分布</div>
              <Chart :option="statusOption" />
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="16" style="margin-top: 16px">
          <el-col :xs="24" :md="12">
            <el-card shadow="never">
              <div class="chart-title">商品价格区间分布</div>
              <Chart :option="priceOption" />
            </el-card>
          </el-col>
          <el-col :xs="24" :md="12">
            <el-card shadow="never">
              <div class="chart-title">热门商品收藏 TOP10</div>
              <Chart :option="hotOption" />
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="16" style="margin-top: 16px">
          <el-col :span="24">
            <el-card shadow="never">
              <div class="chart-title">卖家发布商品排行 TOP10</div>
              <Chart :option="userRankOption" />
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <!-- ==================== 用户管理 ==================== -->
      <el-tab-pane label="用户管理" name="users">
        <el-table v-loading="userLoading" :data="users">
          <el-table-column prop="id" label="ID" width="70" />
          <el-table-column prop="username" label="用户名" width="140" />
          <el-table-column prop="nickname" label="昵称" width="140" />
          <el-table-column prop="phone" label="手机号" width="140" />
          <el-table-column label="角色" width="100">
            <template #default="{ row }">
              <el-tag :type="row.role === 'admin' ? 'danger' : 'info'" size="small">
                {{ row.role === 'admin' ? '管理员' : '用户' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
                {{ row.status === 1 ? '正常' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="注册时间" width="180" />
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button
                size="small"
                :type="row.status === 1 ? 'danger' : 'primary'"
                @click="changeUserStatus(row)"
              >
                {{ row.status === 1 ? '禁用' : '启用' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div v-if="userTotal > 0" class="pager">
          <el-pagination
            background
            layout="prev, pager, next, total"
            :total="userTotal"
            :page-size="userPageSize"
            :current-page="userPage"
            @current-change="onUserPageChange"
          />
        </div>
      </el-tab-pane>

      <!-- ==================== 分类管理 ==================== -->
      <el-tab-pane label="分类管理" name="categories">
        <div class="head-row" style="margin-bottom: 16px">
          <el-button type="primary" @click="openCategoryDialog()">+ 新增分类</el-button>
        </div>

        <el-table :data="categories">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="name" label="分类名称" />
          <el-table-column prop="sort" label="排序值" width="100" />
          <el-table-column label="操作" width="180">
            <template #default="{ row }">
              <el-button size="small" @click="openCategoryDialog(row)">编辑</el-button>
              <el-button size="small" type="danger" @click="removeCategory(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- ==================== 商品管理 ==================== -->
      <el-tab-pane label="商品管理" name="goods" lazy>
        <GoodsManage />
      </el-tab-pane>

      <!-- ==================== 评论管理 ==================== -->
      <el-tab-pane label="评论管理" name="comments" lazy>
        <CommentManage />
      </el-tab-pane>

      <!-- ==================== 举报管理 ==================== -->
      <el-tab-pane label="举报管理" name="reports" lazy>
        <ReportManage />
      </el-tab-pane>

      <!-- ==================== 订单管理 ==================== -->
      <el-tab-pane label="订单管理" name="orders" lazy>
        <OrderManage />
      </el-tab-pane>

      <!-- ==================== 操作日志 ==================== -->
      <el-tab-pane label="操作日志" name="logs" lazy>
        <LogManage />
      </el-tab-pane>
    </el-tabs>

    <!-- 分类弹窗 -->
    <el-dialog
      v-model="categoryDialogVisible"
      :title="categoryForm.id ? '编辑分类' : '新增分类'"
      width="420px"
    >
      <el-form :model="categoryForm" label-width="80px">
        <el-form-item label="分类名称" required>
          <el-input v-model="categoryForm.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="排序值">
          <el-input-number v-model="categoryForm.sort" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="categoryDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCategory">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import Chart from '../components/Chart.vue'
import GoodsManage from '../components/admin/GoodsManage.vue'
import CommentManage from '../components/admin/CommentManage.vue'
import ReportManage from '../components/admin/ReportManage.vue'
import OrderManage from '../components/admin/OrderManage.vue'
import LogManage from '../components/admin/LogManage.vue'
import { money } from '../utils'
import {
  getOverview,
  getCategoryGoods,
  getGoodsStatus,
  getHotGoods,
  getPriceRange,
  getUserGoodsRank,
  adminUserPage,
  adminChangeUserStatus,
  getAllCategories,
  addCategory,
  updateCategory,
  deleteCategory
} from '../api'

const tab = ref('overview')

// ==================== 统计 ====================
const overview = reactive({})
const categoryOption = ref(null)
const statusOption = ref(null)
const priceOption = ref(null)
const hotOption = ref(null)
const userRankOption = ref(null)

const cards = computed(() => [
  { label: '用户总数', value: overview.userCount ?? 0 },
  { label: '商品总数', value: overview.goodsCount ?? 0 },
  { label: '在售商品', value: overview.onSaleCount ?? 0 },
  { label: '订单总数', value: overview.orderCount ?? 0 },
  { label: '已完成订单', value: overview.completedOrderCount ?? 0 },
  { label: '成交总额(元)', value: money(overview.totalAmount) }
])

function pieOption(data, nameKey, valueKey) {
  return {
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [
      {
        type: 'pie',
        radius: ['35%', '65%'],
        center: ['50%', '45%'],
        data: data.map((d) => ({ name: d[nameKey], value: d[valueKey] })),
        label: { formatter: '{b}: {c} ({d}%)' }
      }
    ]
  }
}

function barOption(data, nameKey, valueKey, horizontal) {
  const names = data.map((d) => d[nameKey])
  const values = data.map((d) => d[valueKey])
  const option = {
    tooltip: { trigger: 'axis' },
    grid: { left: '12%', right: '6%', bottom: '12%', containLabel: true },
    series: [
      { type: 'bar', data: values, itemStyle: { color: '#409eff' }, barMaxWidth: 30 }
    ]
  }
  if (horizontal) {
    option.yAxis = { type: 'category', data: names }
    option.xAxis = { type: 'value' }
  } else {
    option.xAxis = { type: 'category', data: names }
    option.yAxis = { type: 'value' }
  }
  return option
}

async function loadStats() {
  const [ov, cg, gs, pr, hot, rank] = await Promise.all([
    getOverview().catch(() => ({})),
    getCategoryGoods().catch(() => []),
    getGoodsStatus().catch(() => []),
    getPriceRange().catch(() => []),
    getHotGoods(10).catch(() => []),
    getUserGoodsRank(10).catch(() => [])
  ])
  Object.assign(overview, ov)
  categoryOption.value = pieOption(cg, 'name', 'count')

  const statusName = { 0: '下架', 1: '在售', 2: '已售出' }
  statusOption.value = pieOption(
    gs.map((s) => ({ name: statusName[s.status] || s.status, count: s.count })),
    'name',
    'count'
  )

  priceOption.value = barOption(pr, 'rangeName', 'count', false)
  hotOption.value = barOption(hot, 'title', 'collectCount', true)
  userRankOption.value = barOption(
    rank.map((u) => ({ ...u, nickname: u.nickname || '用户' + u.userId })),
    'nickname',
    'goodsCount',
    true
  )
}

// ==================== 用户管理 ====================
const users = ref([])
const userTotal = ref(0)
const userPage = ref(1)
const userPageSize = 10
const userLoading = ref(false)

async function loadUsers() {
  userLoading.value = true
  try {
    const page = await adminUserPage({ pageNum: userPage.value, pageSize: userPageSize })
    users.value = page.records || []
    userTotal.value = Number(page.total) || 0
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    userLoading.value = false
  }
}

function onUserPageChange(p) {
  userPage.value = p
  loadUsers()
}

async function changeUserStatus(row) {
  const newStatus = row.status === 1 ? 0 : 1
  try {
    await ElMessageBox.confirm(
      `确认${newStatus === 1 ? '启用' : '禁用'}用户「${row.username}」吗？`,
      '提示',
      { type: 'warning' }
    )
  } catch (e) {
    return
  }
  try {
    await adminChangeUserStatus(row.id, newStatus)
    ElMessage.success('操作成功')
    loadUsers()
  } catch (e) {
    // ignore
  }
}

// ==================== 分类管理 ====================
const categories = ref([])
const categoryDialogVisible = ref(false)
const categoryForm = reactive({ id: null, name: '', sort: 0 })

async function loadCategories() {
  categories.value = (await getAllCategories().catch(() => [])) || []
}

function openCategoryDialog(c) {
  if (c) {
    categoryForm.id = c.id
    categoryForm.name = c.name
    categoryForm.sort = c.sort
  } else {
    categoryForm.id = null
    categoryForm.name = ''
    categoryForm.sort = 0
  }
  categoryDialogVisible.value = true
}

async function saveCategory() {
  if (!categoryForm.name.trim()) {
    ElMessage.warning('请输入分类名称')
    return
  }
  const body = { name: categoryForm.name.trim(), sort: categoryForm.sort }
  try {
    if (categoryForm.id) {
      await updateCategory({ id: categoryForm.id, ...body })
      ElMessage.success('修改成功')
    } else {
      await addCategory(body)
      ElMessage.success('新增成功')
    }
    categoryDialogVisible.value = false
    loadCategories()
  } catch (e) {
    // ignore
  }
}

async function removeCategory(c) {
  try {
    await ElMessageBox.confirm(`确认删除分类「${c.name}」吗？`, '提示', { type: 'warning' })
  } catch (e) {
    return
  }
  try {
    await deleteCategory(c.id)
    ElMessage.success('已删除')
    loadCategories()
  } catch (e) {
    // ignore
  }
}

onMounted(() => {
  loadStats()
  loadUsers()
  loadCategories()
})
</script>

<style scoped>
.stat-cards {
  margin-bottom: 16px;
}

.stat-card {
  text-align: center;
  margin-bottom: 12px;
}

.stat-num {
  font-size: 26px;
  font-weight: 700;
  color: #409eff;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 6px;
}

.chart-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 8px;
}

.head-row {
  display: flex;
  justify-content: flex-end;
}
.page-title { --title-hl: #cfc7ea; }
</style>
