<template>
  <div>
    <div class="head-row">
      <h2 class="page-title">站内信</h2>
      <el-button :disabled="!unread" @click="readAll">全部标为已读</el-button>
    </div>

    <el-card shadow="never" class="filter-card">
      <div class="toolbar">
        <el-select v-model="query.type" placeholder="全部类型" clearable style="width: 150px" @change="search">
          <el-option v-for="(v, k) in NOTICE_TYPE" :key="k" :label="v.text" :value="k" />
        </el-select>
        <el-checkbox v-model="query.unreadOnly" @change="search">只看未读</el-checkbox>
      </div>
    </el-card>

    <div v-loading="loading">
      <el-empty v-if="!loading && !list.length" description="暂无消息" />
      <div
        v-for="n in list"
        :key="n.id"
        class="notice-item"
        :class="{ unread: !n.isRead }"
        @click="openNotice(n)"
      >
        <div class="notice-head">
          <el-tag :type="NOTICE_TYPE[n.type]?.type || 'info'" size="small">
            {{ NOTICE_TYPE[n.type]?.text || n.type }}
          </el-tag>
          <span class="notice-title">{{ n.title }}</span>
          <el-badge v-if="!n.isRead" is-dot class="dot" />
          <span class="notice-time">{{ n.createTime }}</span>
        </div>
        <div class="notice-content">{{ n.content }}</div>
      </div>
    </div>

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
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getNoticePage, readNotice, readAllNotices } from '../api'
import { NOTICE_TYPE } from '../utils/constants'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const list = ref([])
const total = ref(0)
const unread = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, type: null, unreadOnly: false })

async function load() {
  loading.value = true
  try {
    const params = { pageNum: query.pageNum, pageSize: query.pageSize }
    if (query.type) params.type = query.type
    if (query.unreadOnly) params.unreadOnly = true
    const page = await getNoticePage(params)
    list.value = page?.records || []
    total.value = Number(page?.total) || 0
    unread.value = list.value.filter((n) => !n.isRead).length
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

async function openNotice(n) {
  if (!n.isRead) {
    await readNotice(n.id).catch(() => {})
    n.isRead = 1
  }
  // 按类型跳转：collect/comment -> 商品；order -> 订单；system -> 停留
  if ((n.type === 'collect' || n.type === 'comment') && n.bizId) {
    router.push('/market?goodsId=' + n.bizId)
  } else if (n.type === 'order') {
    router.push('/orders')
  }
}

async function readAll() {
  try {
    await readAllNotices()
    ElMessage.success('已全部标为已读')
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

.filter-card {
  margin: 8px 0 16px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
}

.notice-item {
  padding: 14px 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  background: #fff;
  border-radius: 6px;
  margin-bottom: 8px;
}

.notice-item:hover {
  background: #f7fafa;
}

.notice-item.unread .notice-title {
  font-weight: 700;
}

.notice-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.notice-title {
  color: #263238;
  font-size: 15px;
}

.dot {
  margin-top: 2px;
}

.notice-time {
  margin-left: auto;
  color: #909399;
  font-size: 12px;
}

.notice-content {
  color: #606266;
  font-size: 13px;
  line-height: 1.6;
}
.page-title { --title-hl: #bfe6de; }
</style>
