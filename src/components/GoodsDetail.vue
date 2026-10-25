<template>
  <el-dialog
    :model-value="visible"
    :title="goods ? goods.title : '商品详情'"
    width="min(960px, 94vw)"
    align-center
    @update:model-value="(v) => emit('update:visible', v)"
  >
    <div v-if="loading" class="center">加载中...</div>
    <div v-else-if="goods" class="detail-layout">
      <!-- 左栏：商品信息。内容长了自己滚，不把右栏的评论顶出视野 -->
      <div class="detail-left">
        <img :src="imgSrc(goods.imgUrl)" class="detail-img" alt="" />

        <div class="detail-title">
          {{ goods.title }}
          <el-tag :type="goodsStatus(goods.status).type" size="small">
            {{ goodsStatus(goods.status).text }}
          </el-tag>
        </div>
        <div class="price-row">
          <span class="detail-price">￥{{ money(goods.price) }}</span>
          <span v-if="goods.expectPrice != null && goods.expectPrice !== goods.price" class="expect-price">
            期望成交价 ￥{{ money(goods.expectPrice) }}（可议价）
          </span>
        </div>
        <div class="detail-meta">
          <span>收藏 {{ goods.collectCount ?? 0 }}</span>
          <span>浏览 {{ goods.viewCount ?? 0 }}</span>
          <span v-if="goods.conditionLevel">成色：{{ goods.conditionLevel }}</span>
          <span v-if="goods.campus">校区：{{ goods.campus }}</span>
          <span v-if="goods.tradeLocation">交易地点：{{ goods.tradeLocation }}</span>
        </div>
        <div class="seller-line">
          <!-- 卖家头像=同款按键：和评论区头像一套悬停反馈 + 进主页，点"匿名"文字那条链接也行 -->
          <button type="button" class="avatar-btn" aria-label="去卖家主页" @click="goSeller">
            <el-avatar :size="28" :src="goods.sellerAvatar || ''">
              {{ (goods.sellerNickname || '匿').charAt(0) }}
            </el-avatar>
          </button>
          卖家：
          <el-link type="primary" :underline="false" class="seller-link" @click="goSeller">
            {{ goods.sellerNickname || '匿名' }}
          </el-link>
          <el-link
            v-if="!goods.isOwner"
            class="report-link"
            type="info"
            :underline="false"
            @click="openReport('goods', goods.id, goods.title)"
          >
            举报
          </el-link>
        </div>
        <div class="detail-desc">{{ goods.description || '暂无描述' }}</div>

        <div v-if="goods.contact" class="contact-line">联系方式：{{ goods.contact }}</div>

        <div class="actions">
          <template v-if="userStore.isLogin">
            <el-button v-if="canBuy" type="primary" @click="buy">立即购买</el-button>
            <!-- 收藏=状态贴纸键：未收藏=纸白空心星；已收藏=黄油实心+半按下沉。
                 光看长相就知道收没收，不用读文字 -->
            <button
              type="button"
              class="collect-btn"
              :class="{ on: collected }"
              :aria-pressed="collected"
              @click="toggleCollect"
            >
              <el-icon><StarFilled v-if="collected" /><Star v-else /></el-icon>
              {{ collected ? '已收藏' : '收藏' }}
            </button>
          </template>
          <el-button v-else type="primary" @click="goLogin">登录后可购买 / 收藏</el-button>
          <!-- 未登录也露出按钮：点击走登录，私信是"围绕商品"的主要转化入口，不该静默消失 -->
          <el-button v-if="!goods.isOwner" @click="dmSeller">私信卖家</el-button>
        </div>
      </div>

      <!-- 右栏：评论流。列表区自己滚，输入区永远钉在右栏底部（dock），滚多远都不丢 -->
      <div class="detail-comments">
        <div class="comments-title">
          评论
          <span v-if="commentTotal" class="comments-count">{{ commentTotal }}</span>
        </div>

        <div class="comments-scroll" @scroll.passive="onCommentsScroll">
          <div v-if="!comments.length" class="center">还没有评论</div>
          <div v-for="c in comments" :key="c.id" class="comment-item">
            <div class="comment-row">
              <button
                type="button"
                class="avatar-btn"
                :aria-label="`去${c.nickname || '这位同学'}的主页`"
                @click.stop="goUser(c.userId)"
              >
                <el-avatar :size="32" :src="c.avatar ? imgSrc(c.avatar) : ''">
                  {{ (c.nickname || '匿').charAt(0) }}
                </el-avatar>
              </button>
              <div class="comment-body">
                <div class="comment-head">
                  <span class="comment-nick">{{ c.nickname || '匿名用户' }}</span>
                  <span class="comment-time">{{ c.createTime }}</span>
                </div>
                <div class="comment-text">{{ c.content }}</div>
                <div class="comment-ops">
                  <el-link v-if="userStore.isLogin" type="info" :underline="false" @click="startReply(c)">
                    回复
                  </el-link>
                  <el-link v-if="c.isOwner" type="danger" :underline="false" @click="delComment(c)">删除</el-link>
                  <el-link
                    v-else-if="userStore.isLogin"
                    type="info"
                    :underline="false"
                    @click="openReport('comment', c.id, c.content)"
                  >
                    举报
                  </el-link>
                </div>

                <!-- 楼中楼：预览 1 条；展开按 1→4→9→14 阶梯加载，每次都请求"从头要 want 条"整体替换，
                     阶梯步长不会踩分页边界，同缓存前缀天然不撞重复行 -->
                <div v-if="c.replies && c.replies.length" class="reply-block">
                  <div v-for="r in c.replies" :key="r.id" class="reply-row">
                    <button
                      type="button"
                      class="avatar-btn"
                      :aria-label="`去${r.nickname || '这位同学'}的主页`"
                      @click.stop="goUser(r.userId)"
                    >
                      <el-avatar :size="22" :src="r.avatar ? imgSrc(r.avatar) : ''">
                        {{ (r.nickname || '匿').charAt(0) }}
                      </el-avatar>
                    </button>
                    <div class="reply-main">
                      <div class="comment-head">
                        <!-- 抖音式署名：只有接"楼主之外的人"的话才出箭头，回复楼主靠位置表意 -->
                        <span class="comment-nick">
                          {{ r.nickname || '匿名用户' }}
                          <template v-if="r.replyToNickname">
                            <span class="reply-arrow">▶</span>
                            <span class="reply-at">{{ r.replyToNickname }}</span>
                          </template>
                        </span>
                        <span class="comment-time">{{ r.createTime }}</span>
                      </div>
                      <div class="comment-text">{{ r.content }}</div>
                      <div class="comment-ops">
                        <el-link v-if="userStore.isLogin" type="info" :underline="false" @click="startReply(c, r)">
                          回复
                        </el-link>
                        <el-link v-if="r.isOwner" type="danger" :underline="false" @click="delComment(r)">删除</el-link>
                        <el-link
                          v-else-if="userStore.isLogin"
                          type="info"
                          :underline="false"
                          @click="openReport('comment', r.id, r.content)"
                        >
                          举报
                        </el-link>
                      </div>
                    </div>
                  </div>
                  <div class="reply-actions">
                    <el-button
                      v-if="c.replyCount > c.replies.length"
                      link
                      type="primary"
                      :loading="c._loading"
                      @click="expandReplies(c)"
                    >
                      {{ c._expanded ? `再展示 ${Math.min(REPLY_STEP_NEXT, c.replyCount - c.replies.length)} 条` : `展开其他 ${c.replyCount - c.replies.length} 条回复` }}
                    </el-button>
                    <el-button v-if="c._expanded" link type="info" @click="collapseReplies(c)">收起</el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="commentLoading && comments.length" class="center comment-foot">加载中...</div>
        </div>

        <div class="comment-dock">
          <template v-if="userStore.isLogin">
            <div v-if="replyTarget" class="reply-hint">
              正在回复 @{{ replyTarget.toNickname }}
              <el-link type="info" :underline="false" @click="cancelReply">取消</el-link>
            </div>
            <div class="comment-input">
              <el-input
                ref="commentInputRef"
                v-model="commentText"
                :placeholder="replyTarget ? '回复 @' + replyTarget.toNickname + '：' : '说点什么...'"
                maxlength="200"
                @keyup.enter="submitComment"
              />
              <el-button type="primary" @click="submitComment">{{ replyTarget ? '回复' : '发表' }}</el-button>
            </div>
          </template>
          <div v-else class="dock-guest">登录后可发表评论、参与楼中楼讨论</div>
        </div>
      </div>
    </div>

    <ReportDialog
      v-model:visible="reportVisible"
      :target-type="reportTarget.type"
      :target-id="reportTarget.id"
      :target-summary="reportTarget.summary"
    />
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '../store/user'
import {
  getGoodsDetail,
  getCommentList,
  getCommentReplies,
  addComment,
  deleteComment,
  isCollect,
  addCollect,
  cancelCollect,
  createOrder
} from '../api'
import { money, imgSrc } from '../utils'
import { goodsStatus } from '../utils/constants'
import ReportDialog from './ReportDialog.vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  goodsId: { type: Number, default: null }
})
const emit = defineEmits(['update:visible', 'bought'])

const router = useRouter()
const userStore = useUserStore()

const COMMENT_PAGE_SIZE = 10
//回复阶梯：服务端预览 1 条，第一次展开到 4（1+3），之后每步 +5。
//步长不是分页页码：每次请求都是"第1页、pageSize=累计想要条数"整体替换，
//想凑什么阶梯都不怕页边界错位，代价只是重复传前几条（数据本就在服务端内存里，很轻）
const REPLY_STEP_FIRST = 4
const REPLY_STEP_NEXT = 5
const loading = ref(false)
const goods = ref(null)
const comments = ref([])
const commentTotal = ref(0)
const commentPage = ref(1)
const commentLoading = ref(false)
const commentText = ref('')
//当前回复目标：{ topId, toId, toNickname }。null=发普通顶层评论
const replyTarget = ref(null)
//dock 里的输入框实例：点「回复」后把焦点送过去（手机上顺带弹起键盘），不用手找光标在哪
const commentInputRef = ref(null)
const collected = ref(false)
const reportVisible = ref(false)
const reportTarget = ref({ type: 'goods', id: null, summary: '' })

const canBuy = computed(() => goods.value && goods.value.status === 1 && !goods.value.isOwner)

watch(
  () => props.visible,
  (v) => {
    if (v && props.goodsId) load()
  }
)

async function fetchComments(goodsId, page, append) {
  commentLoading.value = true
  try {
    const data = await getCommentList({ id: goodsId, pageNum: page, pageSize: COMMENT_PAGE_SIZE })
    const records = data?.records || []
    comments.value = append ? [...comments.value, ...records] : records
    commentTotal.value = Number(data?.total) || 0
    commentPage.value = page
  } catch (e) {
    if (!append) comments.value = []
  } finally {
    commentLoading.value = false
  }
}

async function load() {
  loading.value = true
  goods.value = null
  comments.value = []
  commentTotal.value = 0
  replyTarget.value = null
  collected.value = false
  try {
    goods.value = await getGoodsDetail(props.goodsId)

    // 评论为公开接口；带 token 时服务端按登录者计算 isOwner
    await fetchComments(goods.value.id, 1, false)

    // 收藏状态优先用详情返回的 isCollected
    collected.value = !!goods.value.isCollected
    if (userStore.isLogin && goods.value.isCollected == null) {
      collected.value = await isCollect(goods.value.id).catch(() => false)
    }
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    loading.value = false
  }
}

async function toggleCollect() {
  try {
    if (collected.value) {
      await cancelCollect(goods.value.id)
      collected.value = false
      goods.value.collectCount = Math.max(0, (goods.value.collectCount ?? 0) - 1)
      ElMessage.success('已取消收藏')
    } else {
      await addCollect(goods.value.id)
      collected.value = true
      goods.value.collectCount = (goods.value.collectCount ?? 0) + 1
      // 文案与按钮同一词汇表：按钮亮成"已收藏"，toast 说"已加入收藏"
      ElMessage.success('已加入收藏')
    }
    // 收藏后不重拉详情：后端 getDetail 每次调用都会计一次浏览量
  } catch (e) {
    // ignore
  }
}

async function buy() {
  try {
    await ElMessageBox.confirm('确认购买该商品吗？', '提示', { type: 'warning' })
  } catch (e) {
    return
  }
  try {
    await createOrder(goods.value.id)
    ElMessage.success('下单成功，等待卖家确认')
    emit('update:visible', false)
    emit('bought')
  } catch (e) {
    // ignore
  }
}

async function submitComment() {
  const content = commentText.value.trim()
  if (!content) {
    ElMessage.warning('请输入评论内容')
    return
  }
  const target = replyTarget.value
  try {
    const body = { goodsId: goods.value.id, content }
    if (target) {
      body.parentId = target.topId
      body.replyToCommentId = target.toId
    }
    const newId = await addComment(body)   // 服务端回填的新行 id（IdType.AUTO）
    commentText.value = ''
    replyTarget.value = null
    ElMessage.success(target ? '回复成功' : '评论成功')
    applyLocalComment(target, newId, content)
  } catch (e) {
    // ignore：拦截器已提示
  }
  //连楼是常态：发完把焦点留在输入框，手机上键盘也不至于掉下去再弹一次
  nextTick(() => commentInputRef.value?.focus())
}

/**
 * 把刚发的那条插进当前列表，而不是整表重拉 —— 重拉会把用户展开过的每一栋楼全部收起，
 * 而且新行的展示数据（自己的昵称/头像/内容/回复目标）本地本来就全有，唯一缺的
 * createTime 用本地钟近似（显示值，下次整页刷新会被服务端真值覆盖；排序在客户端
 * 也不依赖它：置顶组靠 unshift、接话靠"插在目标行后面"，位置就是规则本身）
 */
function applyLocalComment(target, newId, content) {
  //契约兜底：服务端必须回新行 id。null = 后端还是旧版本（或序列化丢空）——
  //插一条 id:null 的行会让 Vue key 撞车、删除/举报全断，只能退回整表重拉换正确性
  if (newId == null) {
    fetchComments(goods.value.id, 1, false)
    return
  }
  const me = userStore.user || {}
  const row = {
    id: newId, goodsId: goods.value.id,
    userId: me.id, nickname: me.nickname || '', avatar: me.avatar || '',
    content, isOwner: true, createTime: nowLikeServer()
  }
  if (!target) {
    //新顶层楼：服务端楼序=楼内最新活动在前，这条就是全列表最新 → 插到队头
    Object.assign(row, { parentId: null, replies: [], replyCount: 0 })
    comments.value.unshift(row)
    commentTotal.value += 1
    return
  }
  const top = comments.value.find((x) => x.id === target.topId)
  if (!top) {
    //目标楼不在已加载的分页里（回复入口在没渲染的行上不可能出现，防御一下）：退回整表刷新
    fetchComments(goods.value.id, 1, false)
    return
  }
  const arr = top.replies || (top.replies = [])
  const isPinned = target.toId === top.id   // 回楼主主评论 → 置顶组（与服务端同一条判定）
  row.parentId = top.id
  //箭头规则与服务端一致：置顶组无箭头；接话组 @目标行作者（昵称空兜底"匿名用户"）
  row.replyToNickname = isPinned ? null : (target.toNickname || '匿名用户')
  top.replyCount = (top.replyCount || 0) + 1
  if (isPinned) {
    arr.unshift(row)                          // 置顶组在接话组之前、组内最新在前 → 新行就是组头
    if (!top._expanded) top.replies = [row]   // 折叠态预览=组头=刚发的这条，旧预览行本就该被服务端规则挤掉
  } else {
    const idx = arr.findIndex((r) => r.id === target.toId)
    idx >= 0 ? arr.splice(idx + 1, 0, row) : arr.push(row)   // 目标行在展开范围外 → 退化到接话组末尾
    //折叠态下接话不能只留一行，不然刚发的直接被裁没 —— 顺手展开这栋楼，用户立刻看得到自己那句话
    if (!top._expanded) {
      top._expanded = true
      top._want = top.replies.length
    }
  }
}

function nowLikeServer() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function startReply(top, child) {
  const t = child || top
  replyTarget.value = { topId: top.id, toId: t.id, toNickname: t.nickname || '匿名用户' }
  //dock 常驻可见，但要的是"点完就能打字"：等提示条渲染出来再抢焦点
  nextTick(() => commentInputRef.value?.focus())
}

function cancelReply() {
  replyTarget.value = null
}

// 展开：算出"这次一共要看到第几条"，一次请求把前 want 条整段换回来（见 REPLY_STEP_* 注释）
async function expandReplies(c) {
  const want = Math.min(c._want == null ? REPLY_STEP_FIRST : c._want + REPLY_STEP_NEXT, c.replyCount)
  c._loading = true
  try {
    const data = await getCommentReplies({ id: c.id, pageNum: 1, pageSize: want })
    c.replies = data?.records || []
    c._want = want
    c._expanded = true
  } catch (e) {
    // ignore：拦截器已提示
  } finally {
    c._loading = false
  }
}

function collapseReplies(c) {
  //收起只回到"最新 1 条"的预览态 —— 与服务端预览同一条同序前缀，不需要另存快照
  c._expanded = false
  c._want = 1
  c.replies = c.replies.slice(0, 1)
}

// 评论流触底自动翻页；"加载更多"按钮就不需要了（失败静默，下次滚动还会再试）
function onCommentsScroll(e) {
  const el = e.target
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 60) {
    if (!commentLoading.value && comments.value.length < commentTotal.value) {
      loadMoreComments()
    }
  }
}

async function loadMoreComments() {
  await fetchComments(goods.value.id, commentPage.value + 1, true)
}

async function delComment(c) {
  //顶层删了整楼连坐（后端行为），确认框必须提前说清，不然楼主以为只删一条
  const cascade = !c.parentId && (c.replyCount ?? 0) > 0 ? `，连同 ${c.replyCount} 条回复一起删除` : ''
  try {
    await ElMessageBox.confirm(`确认删除这条评论吗${cascade}？`, '提示', { type: 'warning' })
  } catch (e) {
    return
  }
  try {
    await deleteComment(c.id)
    ElMessage.success('已删除')
    //和发送同款纪律：删的是哪行就从哪摘掉，不做整表重拉（重拉会把展开过的楼全收起）
    if (c.parentId) {
      const top = comments.value.find((x) => x.id === c.parentId)
      if (!top) {
        fetchComments(goods.value.id, 1, false)
        return
      }
      const idx = (top.replies || []).findIndex((r) => r.id === c.id)
      if (idx >= 0) top.replies.splice(idx, 1)
      top.replyCount = Math.max(0, (top.replyCount || 1) - 1)
      //删的正是折叠预览头（置顶组第一条）→ 预览换到下一行，服务端重排后也是这个序
      if (!top._expanded && idx === 0 && top.replies.length) top.replies = top.replies.slice(0, 1)
    } else {
      comments.value = comments.value.filter((x) => x.id !== c.id)
      commentTotal.value = Math.max(0, commentTotal.value - 1)
    }
  } catch (e) {
    // ignore
  }
}

function openReport(type, id, summary) {
  reportTarget.value = { type, id, summary }
  reportVisible.value = true
}

function goLogin() {
  emit('update:visible', false)
  router.push('/login')
}

function goSeller() {
  if (!goods.value?.sellerId) return
  emit('update:visible', false)
  router.push('/seller/' + goods.value.sellerId)
}

// 评论区头像 → 任意评论人的主页。userId 为 null（老数据/防御）就不动 ——
// 点了没反应比跳去 /seller/null 报错体面；主页路由本就公开，这里不新增权限面
function goUser(userId) {
  if (!userId) return
  emit('update:visible', false)
  router.push('/seller/' + userId)
}

//聊天页带上商品 id + 标题：id 给后端做"上下文商品"，标题只做聊天头展示（encode 防 &/#）
function dmSeller() {
  if (!goods.value?.sellerId) return
  if (!userStore.isLogin) {
    goLogin()
    return
  }
  emit('update:visible', false)
  router.push(
    `/chat/${goods.value.sellerId}?goodsId=${goods.value.id}&title=${encodeURIComponent(goods.value.title)}`
  )
}
</script>

<style scoped>
/* ============ 双栏骨架 ============ */
.detail-layout {
  display: flex;
  gap: 20px;
  height: 64vh;
  min-height: 400px;
}

.detail-left {
  flex: 0 0 44%;
  overflow-y: auto;
  /* 滚动容器横向同样裁切：左内边距留 4px，卖家头像的薄荷外环才不会被剪掉开口（右同理） */
  padding: 0 4px 0 4px;
}

.detail-comments {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  border-left: 1px solid #f0f0f0;
  padding-left: 18px;
}

.comments-title {
  flex: none;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  padding-bottom: 8px;
}

.comments-count {
  font-size: 12px;
  color: #909399;
  font-weight: 400;
  margin-left: 4px;
}

.comments-scroll {
  flex: 1;
  overflow-y: auto;
  /* 滚动容器会把横向也裁掉：头像的薄荷外环贴着左边缘会被剪成"开口回路"。
     左右各留几 px 呼吸位 —— 环完整了，右边那 6px 同时躲开滚动条 */
  padding: 2px 6px 2px 4px;
}

/* 输入区钉在右栏底部：不属于滚动区，评论翻到天边它也不动 */
.comment-dock {
  flex: none;
  padding-top: 10px;
  border-top: 1px solid #f0f0f0;
}

.comment-foot {
  font-size: 12px;
  color: #909399;
  padding: 6px 0;
}

.dock-guest {
  text-align: center;
  font-size: 13px;
  color: #909399;
  padding: 4px 0;
}

/* 窄屏（含手机）退回纵向堆叠：双栏是给桌面看的，手机上左右挤等于都看不清 */
@media (max-width: 820px) {
  .detail-layout {
    flex-direction: column;
    height: auto;
    min-height: 0;
  }
  .detail-left {
    flex: none;
    overflow: visible;
  }
  .detail-comments {
    border-left: none;
    border-top: 1px solid #f0f0f0;
    padding-left: 0;
    padding-top: 10px;
  }
  .comments-scroll {
    max-height: 46vh;
  }
}

/* ============ 商品区（原有样式，随双栏微调） ============ */
.detail-img {
  width: 100%;
  max-height: 280px;
  object-fit: cover;
  border-radius: 12px;
  background: #eef1f5;
}

.detail-title {
  font-size: 18px;
  font-weight: 600;
  margin: 14px 0 10px;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 与列表页同款价签：珊瑚底白字、微微歪着 */
.price-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

/* 详情价签=卡片价签的放大版：同一张黄油牌，字号/硬影按比例抬 */
.detail-price {
  display: inline-block;
  color: #5b430f;
  font-family: var(--font-num);
  font-size: 30px;
  line-height: 1.1;
  padding: 2px 14px 0;
  border-radius: 2px;
  background: var(--butter);
  box-shadow: 0 4px 0 var(--butter-deep);
}

.expect-price {
  font-size: 13px;
  color: #718096;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  color: #909399;
  font-size: 13px;
  margin-bottom: 12px;
}

.seller-line {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #606266;
  margin-bottom: 12px;
}

.report-link {
  margin-left: 4px;
  font-size: 12px;
}

.contact-line {
  font-size: 14px;
  color: #167d8d;
  margin-bottom: 12px;
}

.detail-desc {
  color: #606266;
  line-height: 1.7;
  white-space: pre-wrap;
  margin-bottom: 16px;
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;

/* 收藏状态贴纸键：两种长相，一眼分出收没收藏 ——
   未收藏=纸白键+空心星，悬停微微泛黄（暗示"可以贴"）；
   已收藏=黄油实心+实心星+常置半按下沉（"已经贴上"的定格态），再点即撕下。
   高度/字号对齐旁边的 el-button（32px），混搭一行不能一高一矮 */
}

.collect-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  padding: 0 14px;
  border: 2px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 750;
  letter-spacing: 0.04em;
  cursor: pointer;
  box-shadow: 0 3px 0 rgba(70, 66, 92, 0.28);
  transition: background 0.12s ease, transform 0.06s ease, box-shadow 0.06s ease;
}

.collect-btn .el-icon {
  font-size: 16px;
}

.collect-btn:hover {
  background: #fdf6df;
}

.collect-btn:active {
  transform: translateY(3px);
  box-shadow: 0 0 0 rgba(70, 66, 92, 0.28);
}

.collect-btn.on {
  background: var(--butter);
  color: #5b430f;
  transform: translateY(2px);
  box-shadow: 0 1px 0 var(--butter-deep);
}

/* 实心星用珊瑚粉点亮：黄油上一颗"已标记"的星，比同色系黄星跳出来 */
.collect-btn.on .el-icon {
  color: var(--warm);
}

.collect-btn.on:hover {
  background: #ffdf8f;
}

/* 键盘焦点沿用全站黄油粗环；已收藏态自己就是黄的，环换粉色才看得见 */
.collect-btn.on:focus-visible {
  outline-color: var(--pink);
}

/* ============ 评论与楼中楼 ============ */
.comment-item {
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

/* 楼中楼行结构：头像一列、内容弹性一列（min-width:0 防长词撑爆弹窗） */
.comment-row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.comment-body {
  flex: 1;
  min-width: 0;
}

.reply-block {
  margin-top: 6px;
  padding: 6px 10px;
  background: #fafafa;
  border-radius: 8px;
}

.reply-row {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 4px 0;
}

/* 头像按键：包一层原生 button 才有真正的点击/键盘语义。
   hover 就两下：抬起 2px + 描边从薄荷换成黄油 —— 干净 enough，不做气泡
   （气泡在 .comments-scroll 顶部会被裁成半截黑条，看图说话的教训） */
.avatar-btn {
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  transition: transform 0.08s steps(2, end);
}

.avatar-btn:hover {
  transform: translateY(-2px);
}

.avatar-btn:hover :deep(.el-avatar) {
  box-shadow: 0 0 0 2px var(--butter);
}

.avatar-btn:active {
  transform: translateY(1px);
}

.reply-main {
  flex: 1;
  min-width: 0;
}

.reply-arrow {
  color: #c0c4cc;
  font-size: 11px;
  margin: 0 4px;
}

.reply-at {
  color: #909399;
  font-weight: 400;
}

.reply-actions {
  display: flex;
  gap: 4px;
  padding-left: 30px;
}

.comment-head {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #909399;
  margin-bottom: 4px;
}

.comment-nick {
  color: #606266;
  font-weight: 500;
}

.comment-text {
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 4px;
}

.comment-ops {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.reply-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.comment-input {
  display: flex;
  gap: 8px;
}
</style>
