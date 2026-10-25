<template>
  <div class="msg-page">
    <div class="page-head">
      <h2 class="page-title">私信</h2>
      <span v-if="total" class="page-sub">共 {{ total }} 个会话，买卖之间先聊起来</span>
    </div>

    <div v-loading="loading">
      <el-empty v-if="!loading && !list.length" :image-size="120" description="还没有会话">
        <template #extra>
          <el-button type="primary" round @click="router.push('/market')">去商品详情页找卖家聊聊</el-button>
        </template>
      </el-empty>
      <div v-else class="conv-card">
        <div
          v-for="c in list"
          :key="c.peerId"
          class="conv-item"
          :class="{ unread: c.unreadCount > 0 }"
          @click="openChat(c)"
        >
          <el-badge :value="c.unreadCount" :hidden="!c.unreadCount" class="conv-badge">
            <el-avatar :size="44" :src="c.peerAvatar || ''">
              {{ (c.peerNickname || '?').charAt(0) }}
            </el-avatar>
          </el-badge>
          <div class="conv-main">
            <div class="conv-head">
              <span class="conv-nick">{{ c.peerNickname || '用户' + c.peerId }}</span>
              <span class="conv-time">{{ fmtAgo(c.lastTime) }}</span>
            </div>
            <div class="conv-last">
              <span class="last-text">{{ c.lastContent }}</span>
              <span v-if="c.goodsId" class="conv-goods">
                <el-icon><Goods /></el-icon>商品 #{{ c.goodsId }}
              </span>
            </div>
          </div>
          <el-icon class="conv-go"><ArrowRight /></el-icon>
        </div>
      </div>
    </div>

    <div v-if="total > query.pageSize" class="pager">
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
import { Goods, ArrowRight } from '@element-plus/icons-vue'
import { getConversations } from '../api'

const router = useRouter()

const loading = ref(false)
const list = ref([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10 })

//会话列表时间用"人话"：分钟级相对、今天时分、昨天、月日、跨年才给全日期
function fmtAgo(s) {
  if (!s) return ''
  const d = new Date(String(s).replace(/-/g, '/'))
  if (isNaN(d.getTime())) return s
  const diff = Date.now() - d.getTime()
  if (diff < 60e3) return '刚刚'
  if (diff < 3600e3) return `${Math.floor(diff / 60e3)} 分钟前`
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`
  if (d.toDateString() === now.toDateString()) return hm
  const yest = new Date(now)
  yest.setDate(now.getDate() - 1)
  if (d.toDateString() === yest.toDateString()) return `昨天 ${hm}`
  return d.getFullYear() === now.getFullYear() ? `${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

async function load() {
  loading.value = true
  try {
    const page = await getConversations({ pageNum: query.pageNum, pageSize: query.pageSize })
    list.value = page?.records || []
    total.value = Number(page?.total) || 0
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    loading.value = false
  }
}

function onPageChange(p) {
  query.pageNum = p
  load()
}

function openChat(c) {
  //只带 peerId：聊天上下文里的商品在气泡上各自可见，不必替整场会话指定
  router.push(`/chat/${c.peerId}`)
}

onMounted(load)
</script>

<style scoped>
.msg-page {
  max-width: 860px;
  margin: 0 auto;
}

.page-head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 18px;
}

.page-title {
  color: var(--ink);
  font-size: 28px;
  font-weight: 750;
  letter-spacing: -0.02em;
}

.page-sub {
  color: var(--muted);
  font-size: 13px;
}

.conv-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 16px;
  box-shadow: 0 5px 18px rgba(38, 50, 56, 0.04);
  overflow: hidden;
}

.conv-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  cursor: pointer;
  position: relative;
  transition: background 0.15s ease;
}

.conv-item + .conv-item {
  border-top: 1px solid #f2f5f6;
}

.conv-item:hover {
  background: #f6fafb;
}

.conv-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 10%;
  bottom: 10%;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--accent);
  opacity: 0;
  transition: opacity 0.15s ease;
}

.conv-item:hover::before,
.conv-item.unread::before {
  opacity: 1;
}

.conv-badge {
  line-height: 1;
  flex-shrink: 0;
}

.conv-badge :deep(.el-avatar) {
  background: linear-gradient(135deg, #1b94a6, #0d5967);
  color: #fff;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(38, 50, 56, 0.1);
}

.conv-badge :deep(.el-badge__content) {
  border: none;
  background: var(--warm);
  box-shadow: 0 2px 6px rgba(242, 143, 107, 0.45);
}

.conv-main {
  flex: 1;
  min-width: 0;
}

.conv-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 5px;
}

.conv-nick {
  font-size: 15px;
  font-weight: 600;
  color: #3c4850;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conv-item.unread .conv-nick {
  color: var(--ink);
  font-weight: 700;
}

.conv-time {
  color: #a3abb3;
  font-size: 12px;
  flex-shrink: 0;
}

.conv-last {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.last-text {
  color: #8a949c;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conv-item.unread .last-text {
  color: #4c565c;
  font-weight: 500;
}

.conv-goods {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 9px;
  border-radius: 999px;
  background: rgba(22, 125, 141, 0.08);
  color: var(--accent);
  font-size: 12px;
}

.conv-goods .el-icon {
  font-size: 12px;
}

.conv-go {
  flex-shrink: 0;
  color: #c4ccd2;
  transition: transform 0.15s ease, color 0.15s ease;
}

.conv-item:hover .conv-go {
  color: var(--accent);
  transform: translateX(3px);
}

.pager {
  display: flex;
  justify-content: center;
  margin-top: 18px;
}

@media (max-width: 700px) {
  .conv-item {
    padding: 14px 14px;
  }
  .page-head {
    flex-direction: column;
    gap: 4px;
  }
}
.page-title { --title-hl: #bfe6de; }
</style>
