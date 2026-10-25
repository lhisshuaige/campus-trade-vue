<template>
  <div class="chat-page">
    <el-card shadow="never" class="chat-head">
      <div class="head-row">
        <div class="peer">
          <el-button link class="back-link" @click="router.push('/messages')">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <el-avatar :size="38" :src="peer.avatar || ''" class="peer-avatar">
            {{ (peer.nickname || '?').charAt(0) }}
          </el-avatar>
          <div class="peer-id">
            <span class="peer-name">{{ peer.nickname || '对方' }}</span>
            <el-tag v-if="!chatStore.connected" size="small" type="warning" effect="light" round>离线中，重连后可实时收消息</el-tag>
            <el-tag v-else size="small" type="success" effect="light" round class="online-dot">在线</el-tag>
          </div>
        </div>
        <div class="head-actions">
          <el-button link type="primary" @click="router.push(`/seller/${peerId}`)">Ta 的主页</el-button>
          <el-button v-if="!state.blockedByMe" link type="danger" @click="doBlock">拉黑</el-button>
          <el-button v-else link type="info" @click="doUnblock">取消拉黑</el-button>
        </div>
      </div>
      <div v-if="contextGoods" class="context-bar" @click="openContextGoods">
        <el-icon><Goods /></el-icon>
        <span class="ctx-text">关于：{{ contextTitle }}</span>
        <el-icon class="ctx-go"><TopRight /></el-icon>
      </div>
    </el-card>

    <div ref="listRef" v-loading="loading" class="msg-panel">
      <div v-if="hasMore" class="load-earlier">
        <el-button round size="small" :loading="earlierLoading" @click="loadEarlier">加载更早的消息</el-button>
      </div>
      <el-empty v-if="!loading && !messages.length" :image-size="110" description="还没有聊天记录，打个招呼谈谈价格吧" />
      <div
        v-for="m in messages"
        :key="m.id"
        class="bubble-row"
        :class="m.fromId === myId ? 'mine' : 'theirs'"
      >
        <el-avatar :size="32" :src="bubbleAvatar(m).src" class="b-avatar">{{ bubbleAvatar(m).char }}</el-avatar>
        <div class="bubble">
          <div class="bubble-text">{{ m.content }}</div>
          <div class="bubble-meta">
            <span>{{ fmtTime(m.createTime) }}</span>
            <span v-if="m.goodsId" class="bubble-goods" @click.stop="gotoGoods(m.goodsId)">商品 #{{ m.goodsId }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="input-wrap">
      <div v-if="gateHint" class="gate-hint" :class="'gate-' + gateHint.type">
        <el-icon><WarningFilled v-if="gateHint.type !== 'info'" /><InfoFilled v-else /></el-icon>
        <span>{{ gateHint.text }}</span>
      </div>
      <div class="input-bar" :class="{ disabled: inputDisabled }">
        <el-input
          ref="inputRef"
          v-model="draft"
          :placeholder="placeholder"
          :maxlength="inputMaxLen"
          :disabled="inputDisabled"
          @keyup.enter="submit"
        />
        <span
          v-if="!state.unlocked && !state.blockedByPeer && !inputDisabled"
          class="len-tip"
          :class="{ over: overLimit }"
        >{{ draft.trim().length }}/{{ state.firstMsgMax }}</span>
        <el-button type="primary" round :disabled="inputDisabled" :loading="sending" @click="submit">
          <el-icon class="send-ico"><Promotion /></el-icon>发送
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { TopRight, WarningFilled, InfoFilled, Goods, ArrowLeft, Promotion } from '@element-plus/icons-vue'
import { getMsgPage, sendMsg, readConversation, getMsgUnread, getUserProfile, getDmState, blockUser, unblockUser } from '../api'
import { useUserStore } from '../store/user'
import { useChatStore } from '../store/chat'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const chatStore = useChatStore()

const PAGE_SIZE = 20
const myId = computed(() => userStore.user?.id)
const peerId = computed(() => Number(route.params.peerId))
const contextGoods = computed(() => route.query.goodsId ? Number(route.query.goodsId) : null)
const contextTitle = computed(() => route.query.title ? String(route.query.title) : `商品 #${route.query.goodsId}`)

const loading = ref(false)
const earlierLoading = ref(false)
const sending = ref(false)
//输入框是聊天页唯一的重心：进会话/发完消息都自动聚焦，省掉"再点一下"的摩擦。
//禁用态（拉黑/等待回复）时 focus() 是 no-op，调用方不需要加分支
const inputRef = ref(null)
function focusDraft() {
  nextTick(() => inputRef.value?.focus())
}
const draft = ref('')
const messages = ref([])
const total = ref(0)
const pageNum = ref(1)
const peer = reactive({ nickname: '', avatar: '' })
//私信规则权威状态（来自 /message/state，与后端 send() 同源）：
//默认 unlocked=true，是为了"状态接口万一没回来"时不把人误锁成只能发 30 字——
//真正的护栏永远在后端，这里只驱动输入框该显示什么
const state = reactive({ unlocked: true, greetedByMe: false, blockedByMe: false, blockedByPeer: false, firstMsgMax: 30 })
const listRef = ref(null)

const hasMore = computed(() => messages.value.length < total.value)

// —— 输入闸门：完全由后端权威状态推导，前端不自猜解锁态 ——
//禁用输入的四种情况：正在发 / 被对方拉黑 / 我拉黑了对方（双向断开，想发须先取消拉黑）/ 已发招呼但对方还没回（锁定等待）
const inputDisabled = computed(
  () => sending.value || state.blockedByPeer || state.blockedByMe || (!state.unlocked && state.greetedByMe)
)
//物理上限恒 500（DB 口径）：招呼的 30 字不在这里硬截断，
//而用红色计数 + 发送前拦截来提示——"超过 30 弹提醒且发不出去"要靠可见的超限，硬 maxlength 反而弹不出来
const inputMaxLen = computed(() => 500)
const overLimit = computed(() => !state.unlocked && draft.value.trim().length > state.firstMsgMax)
const placeholder = computed(() => {
  if (state.blockedByPeer) return '对方已将你拉黑，无法发送'
  if (state.blockedByMe) return '你已拉黑对方，取消拉黑后才能发送'
  if (!state.unlocked && state.greetedByMe) return '等待对方回复中…'
  if (!state.unlocked) return `打个招呼（${state.firstMsgMax} 字以内）…`
  return '说点什么…（Enter 发送）'
})
//优先级：任一方向的拉黑都断开输入，其中"被对方拉黑"最重（自己解不开）排第一，
//"我拉黑了对方"排第二（出口是头上的"取消拉黑"）；之后才是锁定等待、首次招呼
const gateHint = computed(() => {
  if (state.blockedByPeer) return { text: '对方已将你拉黑，无法再向其发送私信。', type: 'error' }
  if (state.blockedByMe) return { text: '你已拉黑对方，双方私信均已断开；点右上角"取消拉黑"可恢复。', type: 'warning' }
  if (!state.unlocked && state.greetedByMe) return { text: '招呼已发出，等对方回复后即可自由交流。', type: 'warning' }
  if (!state.unlocked) return { text: `首次打招呼限 ${state.firstMsgMax} 字，对方回复后可自由交流。`, type: 'info' }
  return null
})

async function loadState() {
  const s = await getDmState(peerId.value).catch(() => null)
  if (s) Object.assign(state, s)
}

//后端按 id 倒序给（最新在前），聊天窗是正序展示 + 底部贴边，所以整页反转
function reversed(records) {
  return [...(records || [])].reverse()
}

const myUser = computed(() => userStore.user || {})
//气泡左侧头像：自己的用登录态，对方的用 peer 资料；都没头像就取昵称首字
function bubbleAvatar(m) {
  const mine = m.fromId === myId.value
  const name = mine ? (myUser.value.nickname || myUser.value.username || '?') : (peer.nickname || '对')
  return { src: (mine ? myUser.value.avatar : peer.avatar) || '', char: (name || '?').charAt(0) }
}

//时间戳按"今天只给时分、今年补月日、跨年补全年"分级，长会话里一眼定位又不啰嗦
function fmtTime(s) {
  if (!s) return ''
  const d = new Date(String(s).replace(/-/g, '/'))
  if (isNaN(d.getTime())) return s
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`
  if (d.toDateString() === now.toDateString()) return hm
  const sameYear = d.getFullYear() === now.getFullYear()
  const md = `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  return sameYear ? `${md} ${hm}` : `${d.getFullYear()}-${md} ${hm}`
}

async function scrollToBottom() {
  await nextTick()
  const el = listRef.value
  if (el) el.scrollTop = el.scrollHeight
}

async function loadFirstPage() {
  loading.value = true
  pageNum.value = 1
  try {
    const page = await getMsgPage({ peerId: peerId.value, pageNum: 1, pageSize: PAGE_SIZE })
    messages.value = reversed(page?.records)
    total.value = Number(page?.total) || 0
    scrollToBottom()
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    loading.value = false
  }
}

async function loadEarlier() {
  earlierLoading.value = true
  try {
    const next = pageNum.value + 1
    const page = await getMsgPage({ peerId: peerId.value, pageNum: next, pageSize: PAGE_SIZE })
    //更早的一页插到顶部，滚动位置不动——用户要看的就是"顶上多出来的一段"
    messages.value = [...reversed(page?.records), ...messages.value]
    pageNum.value = next
  } catch (e) {
    // ignore
  } finally {
    earlierLoading.value = false
  }
}

async function submit() {
  const content = draft.value.trim()
  if (!content) return
  if (sending.value) return
  //前端先按权威状态挡一道，省一次注定失败的往返；后端仍独立校验（口径同源，不会前后不一）
  if (state.blockedByPeer) { ElMessage.error('对方已将你拉黑，无法发送私信'); return }
  if (state.blockedByMe) { ElMessage.warning('你已拉黑对方，取消拉黑后才能继续发送私信'); return }
  if (!state.unlocked) {
    if (state.greetedByMe) { ElMessage.warning('招呼已发出，请等待对方回复'); return }
    if (content.length > state.firstMsgMax) {
      ElMessage.warning(`首次打招呼请控制在${state.firstMsgMax}字以内，对方回复后可自由交流`)
      return
    }
  }
  sending.value = true
  try {
    const vo = await sendMsg({ toUserId: peerId.value, goodsId: contextGoods.value, content })
    // 发送接口同步返回落库 VO，本地直接上屏，不等 WS 回环
    if (vo && vo.id) {
      messages.value.push(vo)
      draft.value = ''
      scrollToBottom()
      focusDraft() //连发场景：光标留在输入框，接下一条不用手点
      //还在锁定态（这条是招呼）→ 刷新权威状态，让输入框进入"等待回复"禁用
      if (!state.unlocked) loadState()
    }
  } catch (e) {
    // 429/400 等由拦截器提示，保留草稿方便改后重发
  } finally {
    sending.value = false
  }
}

async function doBlock() {
  try {
    await ElMessageBox.confirm(
      '拉黑后双方私信都会断开：对方发不进你，你也发不出，随时可取消拉黑恢复。确定拉黑？',
      '拉黑对方',
      { type: 'warning', confirmButtonText: '确定拉黑', cancelButtonText: '再想想' }
    )
  } catch (e) {
    return //用户点了取消
  }
  await blockUser(peerId.value)
  state.blockedByMe = true
  ElMessage.success('已拉黑对方')
}

async function doUnblock() {
  await unblockUser(peerId.value)
  state.blockedByMe = false
  ElMessage.success('已取消拉黑')
}

async function markRead() {
  //读完以服务端计数为准回写角标，不做本地 -n 递减：
  //NavBar 的 REST 快照与本接口的返回先后没有保证，本地加减会算出"2"这种中间值
  await readConversation(peerId.value).catch(() => {})
  const n = await getMsgUnread().catch(() => null)
  if (n != null) chatStore.setUnread(Number(n) || 0)
}

//进入会话：先清这个人的未读角标
onMounted(async () => {
  const p = await getUserProfile(peerId.value).catch(() => null)
  if (p) {
    peer.nickname = p.nickname || p.username || ''
    peer.avatar = p.avatar || ''
  }
  await Promise.all([loadFirstPage(), loadState()])
  markRead()
  focusDraft() //打开聊天页的一刻光标就位，直接打字
})

//同一组件实例换聊天对象（/chat/A -> /chat/B 路由复用）时整体重初始化
watch(peerId, () => {
  draft.value = ''
  Object.assign(state, { unlocked: true, greetedByMe: false, blockedByMe: false, blockedByPeer: false })
  loadFirstPage()
  loadState().then(markRead)
  focusDraft()
})

//实时上屏：只认"当前聊天对象发来的"，别人的推送由角标和会话列表承接
watch(
  () => chatStore.lastEvent,
  (ev) => {
    if (!ev || ev.fromId !== peerId.value) return
    messages.value.push(ev.msg)
    scrollToBottom()
    markRead()
    //对方回话=解锁信号，刷新权威状态，立刻放开输入框
    if (!state.unlocked) loadState()
  }
)

function openContextGoods() {
  router.push('/market?goodsId=' + contextGoods.value)
}

function gotoGoods(id) {
  router.push('/market?goodsId=' + id)
}
</script>

<style scoped>
.chat-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 68px - 48px);
  min-height: 420px;
  max-width: 920px;
  margin: 0 auto;
  width: 100%;
}

.chat-head {
  flex-shrink: 0;
  margin-bottom: 12px;
  border-radius: 16px;
}

.head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.peer {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.back-link {
  color: var(--muted);
  flex-shrink: 0;
}

.peer-avatar {
  flex-shrink: 0;
  border: 2px solid #fff;
  box-shadow: 0 2px 8px rgba(38, 50, 56, 0.12);
  background: linear-gradient(135deg, #1b94a6, #0d5967);
  color: #fff;
  font-weight: 600;
}

.peer-id {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.peer-name {
  font-size: 16px;
  font-weight: 650;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.head-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.context-bar {
  margin-top: 12px;
  padding: 7px 12px;
  border-radius: 10px;
  background: linear-gradient(90deg, rgba(22, 125, 141, 0.08), rgba(22, 125, 141, 0.02));
  border: 1px solid rgba(22, 125, 141, 0.14);
  color: var(--accent);
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  width: fit-content;
  max-width: 100%;
}

.ctx-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ctx-go {
  font-size: 12px;
  opacity: 0.7;
}

.msg-panel {
  flex: 1;
  overflow-y: auto;
  padding: 18px 18px 8px;
  background:
    linear-gradient(180deg, rgba(22, 125, 141, 0.035), rgba(22, 125, 141, 0.008)),
    #fbfdfc;
  border: 1px solid var(--line);
  border-radius: 16px;
  margin-bottom: 12px;
}

.load-earlier {
  text-align: center;
  margin-bottom: 12px;
}

.bubble-row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  margin-bottom: 12px;
}

.bubble-row.mine {
  flex-direction: row-reverse;
}

.b-avatar {
  flex-shrink: 0;
  background: linear-gradient(135deg, #f2a284, var(--warm));
  color: #fff;
  font-size: 13px;
  font-weight: 600;
}

.mine .b-avatar {
  background: linear-gradient(135deg, #1b94a6, #0d5967);
}

.bubble {
  max-width: 68%;
  padding: 10px 14px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px 14px 14px 4px;
  box-shadow: 0 2px 8px rgba(38, 50, 56, 0.05);
}

.mine .bubble {
  background: linear-gradient(135deg, #1e9aad, #147080);
  border: none;
  border-radius: 14px 14px 4px 14px;
  box-shadow: 0 4px 12px rgba(22, 125, 141, 0.22);
}

.bubble-text {
  font-size: 14px;
  color: var(--ink);
  line-height: 1.65;
  white-space: pre-wrap;
  word-break: break-word;
}

.mine .bubble-text {
  color: #fff;
}

.bubble-meta {
  margin-top: 5px;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  font-size: 11px;
  color: var(--muted);
}

.mine .bubble-meta {
  color: rgba(255, 255, 255, 0.72);
}

.bubble-goods {
  color: var(--accent);
  cursor: pointer;
}

.mine .bubble-goods {
  color: #cdeef4;
  text-decoration: underline;
}

.input-wrap {
  flex-shrink: 0;
}

.gate-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  line-height: 1.4;
  padding: 6px 12px;
  border-radius: 10px;
  margin-bottom: 8px;
}

.gate-info {
  background: rgba(22, 125, 141, 0.07);
  color: var(--accent);
}

.gate-warning {
  background: rgba(242, 143, 107, 0.1);
  color: #b88230;
}

.gate-error {
  background: #fef0f0;
  color: #d04a4a;
}

/* 输入条：像素实体托盘 —— 墨线包边 + 硬影；聚焦时描边换薄荷（整条亮，而不是内部套一个环）。
   原来的 16px 白药丸配内部矩形描边会露出"盒中盒"的剪切毛边 */
.input-bar {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 8px 10px 8px 16px;
  background: var(--paper);
  border: 2px solid var(--ink);
  border-radius: 2px;
  box-shadow: 0 4px 0 var(--shadow);
  transition: border-color 0.12s ease;
}

.input-bar:focus-within {
  border-color: var(--mint-deep);
}

.input-bar.disabled {
  background: #f4f6f0;
  border-color: var(--ink-soft);
  box-shadow: none;
}

.input-bar :deep(.el-input__wrapper) {
  box-shadow: none;
  background: transparent;
  padding: 0;
}

.input-bar :deep(.el-input__inner) {
  height: 32px;
}

.send-ico {
  margin-right: 5px;
}

.input-bar .el-button {
  min-width: 92px;
  flex-shrink: 0;
}

.len-tip {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--muted);
  min-width: 40px;
  text-align: right;
}

.len-tip.over {
  color: #d04a4a;
  font-weight: 650;
}

@media (max-width: 700px) {
  .bubble {
    max-width: 82%;
  }
  .head-actions :deep(.el-button) {
    padding: 4px 6px;
  }
}
</style>
