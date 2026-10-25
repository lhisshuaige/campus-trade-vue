<template>
  <div>
    <el-card shadow="never" class="filter-card">
      <div class="toolbar">
        <el-input v-model="query.userId" placeholder="用户ID" clearable style="width: 110px" @keyup.enter="search" />
        <el-input v-model="query.action" placeholder="操作描述关键字" clearable style="width: 160px" @keyup.enter="search" />
        <el-select v-model="query.status" placeholder="全部结果" clearable style="width: 110px">
          <el-option label="成功" :value="1" />
          <el-option label="失败" :value="0" />
        </el-select>
        <el-date-picker
          v-model="timeRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 340px"
        />
        <el-button type="primary" @click="search">查询</el-button>
      </div>
    </el-card>

    <el-table v-loading="loading" :data="list">
      <el-table-column type="expand">
        <template #default="{ row }">
          <div class="log-detail">
            <p><b>请求方法：</b>{{ row.method }}</p>
            <p><b>参数：</b>{{ row.params || '-' }}</p>
            <p v-if="row.errorMsg" class="err"><b>错误信息：</b>{{ row.errorMsg }}</p>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="username" label="操作人" width="130" />
      <el-table-column prop="action" label="操作" min-width="160" show-overflow-tooltip />
      <el-table-column label="请求" min-width="200">
        <template #default="{ row }">{{ row.httpMethod }} {{ row.requestUri }}</template>
      </el-table-column>
      <el-table-column prop="ip" label="IP" width="130" />
      <el-table-column label="结果" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
            {{ row.status === 1 ? '成功' : '失败' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="耗时" width="90">
        <template #default="{ row }">{{ row.costMs }}ms</template>
      </el-table-column>
      <el-table-column prop="createTime" label="时间" width="170" />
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
import { adminLogPage } from '../../api'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const timeRange = ref(null)
const query = reactive({ pageNum: 1, pageSize: 10, userId: '', action: '', status: null })

async function load() {
  loading.value = true
  try {
    const params = { pageNum: query.pageNum, pageSize: query.pageSize }
    if (query.userId) params.userId = query.userId
    if (query.action) params.action = query.action
    if (query.status !== null && query.status !== '') params.status = query.status
    if (timeRange.value && timeRange.value.length === 2) {
      params.startTime = timeRange.value[0]
      params.endTime = timeRange.value[1]
    }
    const page = await adminLogPage(params)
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

.log-detail {
  padding: 4px 40px;
  font-size: 13px;
  color: #606266;
  word-break: break-all;
}

.log-detail .err {
  color: #f56c6c;
}
</style>
