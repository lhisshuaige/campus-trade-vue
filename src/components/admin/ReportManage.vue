<template>
  <div>
    <el-card shadow="never" class="filter-card">
      <div class="toolbar">
        <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 130px">
          <el-option label="待处理" :value="0" />
          <el-option label="已处理" :value="1" />
          <el-option label="已驳回" :value="2" />
        </el-select>
        <el-select v-model="query.targetType" placeholder="全部对象" clearable style="width: 130px">
          <el-option label="商品" value="goods" />
          <el-option label="评论" value="comment" />
        </el-select>
        <el-input v-model="query.userId" placeholder="举报人ID" clearable style="width: 120px" @keyup.enter="search" />
        <el-button type="primary" @click="search">查询</el-button>
      </div>
    </el-card>

    <el-table v-loading="loading" :data="list">
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="reporterNickname" label="举报人" width="130" />
      <el-table-column label="对象" width="80">
        <template #default="{ row }">
          <el-tag size="small" :type="row.targetType === 'goods' ? 'primary' : 'success'">
            {{ REPORT_TARGET[row.targetType] || row.targetType }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="targetSummary" label="被举报内容" min-width="200" show-overflow-tooltip />
      <el-table-column prop="reason" label="举报原因" min-width="180" show-overflow-tooltip />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag size="small" :type="reportStatus(row.status).type">
            {{ reportStatus(row.status).text }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="举报时间" width="170" />
      <el-table-column prop="handleTime" label="处理时间" width="170" />
      <el-table-column label="操作" width="90">
        <template #default="{ row }">
          <el-button v-if="row.status === 0" size="small" type="primary" @click="openHandle(row)">
            处理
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

    <el-dialog v-model="handleVisible" title="处理举报" width="420px">
      <div v-if="current" class="handle-info">
        <p><b>{{ REPORT_TARGET[current.targetType] }}</b>：{{ current.targetSummary }}</p>
        <p>举报原因：{{ current.reason }}</p>
      </div>
      <el-radio-group v-model="accept">
        <el-radio :value="true">认定违规，举报成立</el-radio>
        <el-radio :value="false">驳回举报</el-radio>
      </el-radio-group>
      <template #footer>
        <el-button @click="handleVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitHandle">确认处理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { adminReportPage, adminHandleReport } from '../../api'
import { reportStatus, REPORT_TARGET } from '../../utils/constants'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, status: null, targetType: null, userId: '' })

const handleVisible = ref(false)
const submitting = ref(false)
const current = ref(null)
const accept = ref(true)

async function load() {
  loading.value = true
  try {
    const params = { pageNum: query.pageNum, pageSize: query.pageSize }
    if (query.status !== null && query.status !== '') params.status = query.status
    if (query.targetType) params.targetType = query.targetType
    if (query.userId) params.userId = query.userId
    const page = await adminReportPage(params)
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

function openHandle(row) {
  current.value = row
  accept.value = true
  handleVisible.value = true
}

async function submitHandle() {
  submitting.value = true
  try {
    await adminHandleReport(current.value.id, accept.value)
    ElMessage.success('处理完成，结果将通过站内信通知举报人')
    handleVisible.value = false
    load()
  } catch (e) {
    // ignore
  } finally {
    submitting.value = false
  }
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

.handle-info {
  margin-bottom: 14px;
  color: #606266;
  font-size: 14px;
  line-height: 1.8;
}
</style>
