<template>
  <div>
    <el-card shadow="never" class="filter-card">
      <div class="toolbar">
        <el-input v-model="query.keyword" placeholder="评论内容关键字" clearable style="width: 200px" @keyup.enter="search" />
        <el-input v-model="query.goodsId" placeholder="商品ID" clearable style="width: 120px" @keyup.enter="search" />
        <el-input v-model="query.userId" placeholder="用户ID" clearable style="width: 120px" @keyup.enter="search" />
        <el-button type="primary" @click="search">查询</el-button>
      </div>
    </el-card>

    <el-table v-loading="loading" :data="list">
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="goodsTitle" label="商品" min-width="180" show-overflow-tooltip />
      <el-table-column prop="nickname" label="评论人" width="140" />
      <el-table-column label="内容" min-width="240" show-overflow-tooltip>
        <template #default="{ row }">
          <!-- 治理列表顶层与回复混排，parentId 是唯一能认出"这是楼里一条回复"的字段 -->
          <el-tag v-if="row.parentId" size="small" type="info" class="reply-tag">回复</el-tag>
          {{ row.content }}
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="评论时间" width="170" />
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <el-button size="small" type="danger" @click="remove(row)">删除</el-button>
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
import { adminCommentPage, adminDeleteComment } from '../../api'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, keyword: '', goodsId: '', userId: '' })

async function load() {
  loading.value = true
  try {
    const params = { pageNum: query.pageNum, pageSize: query.pageSize }
    if (query.keyword) params.keyword = query.keyword
    if (query.goodsId) params.goodsId = query.goodsId
    if (query.userId) params.userId = query.userId
    const page = await adminCommentPage(params)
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

async function remove(row) {
  //管理员删顶层同样走后端连坐逻辑 —— 确认文案必须说清，避免治理时的"顺手一删"抹掉整楼
  const tip = row.parentId
    ? '确认删除这条回复吗？'
    : '确认删除这条评论吗？若它是顶层评论，将连同楼内全部回复一并删除。'
  try {
    await ElMessageBox.confirm(tip, '提示', { type: 'warning' })
  } catch (e) {
    return
  }
  try {
    await adminDeleteComment(row.id)
    ElMessage.success('已删除')
    load()
  } catch (e) {
    // ignore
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

.reply-tag {
  margin-right: 6px;
}
</style>
