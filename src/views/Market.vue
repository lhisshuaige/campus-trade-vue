<template>
  <div>
    <section class="hero">
      <!-- 右侧小场景：热气球 + 太阳云朵 + 星尘 + 小树地面，一整个"跳蚤市集的晴天"。
           统一装进 .hero-scene：纯装饰（aria-hidden）、不挡点击、窄屏整层隐藏，一个开关全管 -->
      <div class="hero-scene" aria-hidden="true">
        <span class="sun"></span>
        <span class="cloud cloud-a"></span>
        <span class="cloud cloud-b"></span>
        <span class="sparkle sp-1"></span>
        <span class="sparkle sp-2"></span>
        <span class="sparkle sp-3"></span>

        <svg class="critter crit-balloon" viewBox="0 0 12 14" shape-rendering="crispEdges">
          <rect x="5" y="0" width="2" height="1" fill="#ff8fa3" />
          <rect x="3" y="1" width="6" height="1" fill="#ff8fa3" />
          <rect x="2" y="2" width="8" height="6" fill="#ff8fa3" />
          <rect x="5" y="1" width="2" height="7" fill="#fffdf6" />
          <rect x="3" y="8" width="6" height="1" fill="#d45873" />
          <rect x="4" y="9" width="1" height="1" fill="#6a5b8f" />
          <rect x="7" y="9" width="1" height="1" fill="#6a5b8f" />
          <rect x="4" y="10" width="4" height="3" fill="#c98a2d" />
          <rect x="4" y="10" width="4" height="1" fill="#8a5e1a" />
        </svg>

        <svg class="critter crit-ghost" viewBox="0 0 12 12" shape-rendering="crispEdges">
          <rect x="4" y="1" width="4" height="1" fill="#efecff" />
          <rect x="3" y="2" width="6" height="1" fill="#efecff" />
          <rect x="2" y="3" width="8" height="6" fill="#efecff" />
          <rect x="4" y="4" width="1" height="1" fill="#6a5b8f" />
          <rect x="7" y="4" width="1" height="1" fill="#6a5b8f" />
          <rect x="5" y="6" width="2" height="1" fill="#b7aee0" />
          <rect x="1" y="9" width="10" height="1" fill="#efecff" />
          <rect x="1" y="10" width="2" height="1" fill="#efecff" />
          <rect x="4" y="10" width="2" height="1" fill="#efecff" />
          <rect x="8" y="10" width="2" height="1" fill="#efecff" />
          <rect x="2" y="5" width="1" height="1" fill="#f7b6c2" />
          <rect x="9" y="5" width="1" height="1" fill="#f7b6c2" />
        </svg>

        <svg class="critter crit-tree" viewBox="0 0 12 14" shape-rendering="crispEdges">
          <rect x="4" y="0" width="4" height="1" fill="#3f8b6a" />
          <rect x="3" y="1" width="6" height="1" fill="#3f8b6a" />
          <rect x="2" y="2" width="8" height="4" fill="#4f9d7c" />
          <rect x="1" y="6" width="10" height="1" fill="#3f8b6a" />
          <rect x="4" y="3" width="1" height="1" fill="#7fc4a0" />
          <rect x="7" y="4" width="1" height="1" fill="#7fc4a0" />
          <rect x="5" y="7" width="2" height="4" fill="#8a6d4f" />
        </svg>

        <svg class="critter crit-cat" viewBox="0 0 12 12" shape-rendering="crispEdges">
          <rect x="2" y="1" width="1" height="1" fill="#f0a35e" />
          <rect x="9" y="1" width="1" height="1" fill="#f0a35e" />
          <rect x="3" y="2" width="6" height="1" fill="#fffdf6" />
          <rect x="2" y="3" width="8" height="4" fill="#fffdf6" />
          <rect x="4" y="4" width="1" height="1" fill="#46425c" />
          <rect x="7" y="4" width="1" height="1" fill="#46425c" />
          <rect x="5" y="5" width="2" height="1" fill="#ef6a80" />
          <rect x="2" y="6" width="1" height="1" fill="#f7b6c2" />
          <rect x="9" y="6" width="1" height="1" fill="#f7b6c2" />
          <rect x="1" y="7" width="10" height="1" fill="#fffdf6" />
          <rect x="1" y="8" width="3" height="1" fill="#fffdf6" />
          <rect x="8" y="8" width="3" height="1" fill="#fffdf6" />
          <rect x="4" y="8" width="4" height="2" fill="#2f4f43" />
          <rect x="2" y="9" width="8" height="1" fill="#fffdf6" />
          <rect x="3" y="10" width="6" height="1" fill="#fffdf6" />
        </svg>

        <!-- 摊位居中在右下空地：条纹遮阳棚 + 小货桌 —— "跳蚤市场"主题的点题角色 -->
        <svg class="critter crit-stall" viewBox="0 0 16 13" shape-rendering="crispEdges">
          <rect x="3" y="0" width="10" height="1" fill="#ff8fa3" />
          <rect x="1" y="1" width="14" height="1" fill="#ff8fa3" />
          <rect x="1" y="2" width="2" height="1" fill="#ff8fa3" />
          <rect x="3" y="2" width="2" height="1" fill="#fffdf6" />
          <rect x="5" y="2" width="2" height="1" fill="#ff8fa3" />
          <rect x="7" y="2" width="2" height="1" fill="#fffdf6" />
          <rect x="9" y="2" width="2" height="1" fill="#ff8fa3" />
          <rect x="11" y="2" width="2" height="1" fill="#fffdf6" />
          <rect x="13" y="2" width="2" height="1" fill="#ff8fa3" />
          <rect x="2" y="3" width="1" height="7" fill="#8a6d4f" />
          <rect x="13" y="3" width="1" height="7" fill="#8a6d4f" />
          <rect x="5" y="6" width="2" height="1" fill="#7fc4a0" />
          <rect x="9" y="6" width="2" height="1" fill="#b5a8ff" />
          <rect x="3" y="7" width="10" height="1" fill="#d9a01f" />
          <rect x="3" y="8" width="10" height="2" fill="#c98a2d" />
        </svg>

        <!-- 两朵小花：黄油花心 + 粉瓣十字，点缀摊位与树之间 -->
        <span class="flower fl-1"></span>
        <span class="flower fl-2"></span>

        <span class="ground"></span>
      </div>
      <h1 class="hero-title">校园跳蚤市场</h1>
      <p class="hero-sub">教材、数码、宿舍好物——上一任主人就在同一个校区，当面看货最踏实</p>
      <div class="hero-search">
        <el-input
          v-model="query.keyword"
          placeholder="搜搜同学留下的宝贝，比如 高数、台灯、自行车"
          @keyup.enter="search"
        />
        <el-button class="hero-go" type="primary" round :loading="loading" @click="search">搜 索</el-button>
      </div>
      <div class="hero-quick">
        <span class="quick-label">大家都在找</span>
        <button v-for="k in quickKeys" :key="k" class="quick-key" @click="quickSearch(k)">{{ k }}</button>
      </div>
    </section>

    <!-- 校区 chips：与分类正交、可同时生效（这正是校区没做进分类树的原因） -->
    <div class="cat-bar campus-bar">
      <span class="bar-label">校区</span>
      <button class="cat-chip" :class="{ on: !query.campus }" @click="pickCampus(null)">全部</button>
      <button
        v-for="cp in GOODS_CAMPUSES"
        :key="cp"
        class="cat-chip"
        :class="{ on: query.campus === cp }"
        @click="pickCampus(cp)"
      >{{ cp }}</button>
    </div>

    <div class="cat-bar">
      <span class="bar-label">分类</span>
      <button class="cat-chip" :class="{ on: !query.categoryId }" @click="pickCat(null)">全部</button>
      <button
        v-for="c in categories"
        :key="c.id"
        class="cat-chip"
        :class="{ on: query.categoryId === c.id }"
        @click="pickCat(c.id)"
      >{{ c.name }}</button>
      <span v-if="total" class="cat-count num">{{ total }} 件在售</span>
    </div>

    <div v-loading="loading" class="goods-grid">
      <el-card
        v-for="g in list"
        :key="g.id"
        class="goods-card"
        shadow="never"
        :body-style="{ padding: '12px' }"
        @click="openDetail(g.id)"
      >
        <div class="thumb-wrap">
          <!-- 无图不再是灰块：品类彩纸 + 首字大字母，"摊位还没铺货"而不是"网站坏了" -->
          <img v-if="g.imgUrl" :src="imgSrc(g.imgUrl)" class="thumb" alt="" />
          <div v-else class="thumb-ph" :class="phClass(g.categoryId)">
            <span class="ph-letter">{{ catLetter(g) }}</span>
            <span class="ph-cat">{{ catName(g.categoryId) }}</span>
          </div>
          <span v-if="g.status === 2" class="img-badge sold">已售出</span>
          <span v-else-if="g.status === 0" class="img-badge off">已下架</span>
          <!-- 校区徽章在图左上角：右上角被状态徽章占了（style.css .img-badge.campus） -->
          <span v-if="g.campus" class="img-badge campus">{{ g.campus }}</span>
        </div>
        <div class="g-title">{{ g.title }}</div>
        <div class="g-foot">
          <span class="g-price">￥{{ money(g.price) }}</span>
        </div>
        <div class="g-meta">
          <span class="num">收藏 {{ g.collectCount ?? 0 }} · 浏览 {{ g.viewCount ?? 0 }}</span>
          · {{ ago(g.createTime) }}
        </div>
      </el-card>
    </div>

    <el-empty v-if="!loading && !list.length" description="换个关键词或分类，说不定就有了">
      <el-button round @click="clearFilters">看全部在售商品</el-button>
    </el-empty>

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

    <GoodsDetail v-model:visible="detailVisible" :goods-id="detailId" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getGoods, getAllCategories } from '../api'
import { money, imgSrc } from '../utils'
import { GOODS_CAMPUSES } from '../utils/constants'
import GoodsDetail from '../components/GoodsDetail.vue'

const route = useRoute()
const loading = ref(false)
const list = ref([])
const categories = ref([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 12, keyword: '', categoryId: null, campus: null })
const detailVisible = ref(false)
const detailId = ref(null)

const quickKeys = ['教材', '耳机', '自行车', '台灯']

// ===== 无图彩纸与卡片 meta 的小派生：categories 本页必加载，首字取品类名；
// 品类没命中（理论不该发生）退到商品标题，再退到"集"，永远渲染得出东西 =====
const catMap = computed(() => {
  const m = {}
  for (const c of categories.value) m[c.id] = c.name
  return m
})
function catName(id) {
  return catMap.value[id] || '好物'
}
function catLetter(g) {
  const s = (catMap.value[g.categoryId] || g.title || '集').trim()
  return s.charAt(0)
}
// 彩纸四张循环：同一 categoryId 恒得同一张，刷新/翻页不会跳色
function phClass(id) {
  return ['ph-a', 'ph-b', 'ph-c', 'ph-d'][(Number(id) || 0) % 4]
}
// 相对时间只做到"月"就停："1 年前"再往下细分没有决策价值，精确日期在详情页有
function ago(t) {
  if (!t) return ''
  const d = new Date(String(t).replace(/-/g, '/'))
  if (Number.isNaN(d.getTime())) return ''
  const days = Math.floor((Date.now() - d.getTime()) / 86400000)
  if (days <= 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 7) return `${days} 天前`
  if (days < 30) return `${Math.floor(days / 7)} 周前`
  return `${Math.floor(days / 30)} 个月前`
}

async function loadCategories() {
  categories.value = (await getAllCategories().catch(() => [])) || []
}

async function load() {
  loading.value = true
  try {
    const params = { pageNum: query.pageNum, pageSize: query.pageSize }
    if (query.keyword) params.keyword = query.keyword
    if (query.categoryId) params.categoryId = query.categoryId
    if (query.campus) params.campus = query.campus
    const page = await getGoods(params)
    list.value = page.records || []
    total.value = Number(page.total) || 0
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

function quickSearch(k) {
  query.keyword = k
  search()
}

function pickCat(id) {
  query.categoryId = id
  search()
}

function pickCampus(cp) {
  query.campus = cp
  search()
}

function clearFilters() {
  query.keyword = ''
  query.categoryId = null
  query.campus = null
  search()
}

function onPageChange(p) {
  query.pageNum = p
  load()
  window.scrollTo({ top: 0 })
}

function openDetail(id) {
  detailId.value = id
  detailVisible.value = true
}

onMounted(() => {
  loadCategories()
  load()
  const gid = Number(route.query.goodsId)
  if (gid) {
    detailId.value = gid
    detailVisible.value = true
  }
})
</script>

<style scoped>
/* 像素晴空面板：淡薄荷天空 + 3px 墨线包边 + 硬投影切角板 —— 首页唯一的"场景"，
   其余页面都是安静纸面，浓墨重彩只花在这一块 */
.hero {
  --notch: 10px;
  position: relative;
  overflow: hidden;
  padding: 42px 44px 36px;
  border: 3px solid var(--ink);
  background: linear-gradient(180deg, #d9efe9 0%, #eef5e8 78%, #f2f5ea 100%);
  filter: drop-shadow(6px 7px 0 var(--shadow));
  clip-path: polygon(
    0 var(--notch), var(--notch) var(--notch), var(--notch) 0,
    calc(100% - var(--notch)) 0, calc(100% - var(--notch)) var(--notch), 100% var(--notch),
    100% calc(100% - var(--notch)), calc(100% - var(--notch)) calc(100% - var(--notch)), calc(100% - var(--notch)) 100%,
    var(--notch) 100%, var(--notch) calc(100% - var(--notch)), 0 calc(100% - var(--notch))
  );
  margin-bottom: 30px;
}

/* 小场景容器：铺满 hero、整层不吃鼠标事件；DOM 排在内容前，天然被文字压住 */
.hero-scene {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

/* 方块太阳：黄油本体 + 小光芒 + 粉点伴星 */
.sun {
  position: absolute;
  right: 56px;
  top: 38px;
  width: 34px;
  height: 34px;
  background: var(--butter);
  box-shadow: 44px -6px 0 -9px var(--butter), -30px 40px 0 -11px var(--pink);
}

/* 像素云：8px 方块拼的三格横条 + 顶块，两朵有大小层叠 */
.cloud {
  position: absolute;
  width: 8px;
  height: 8px;
  background: #fff;
  box-shadow:
    8px 0 #fff, 16px 0 #fff, 24px 0 #fff,
    8px -8px #fff, 16px -8px #fff,
    -8px 8px rgba(255, 255, 255, 0.7), 32px 8px rgba(255, 255, 255, 0.7);
}

.cloud-a {
  right: 190px;
  top: 96px;
}

.cloud-b {
  right: 336px;
  top: 138px;
  transform: scale(0.75);
}

/* 星尘：4px 黄油中心 + 四枚半格尖；steps 闪烁 = 逐帧开关灯，不是渐隐 */
.sparkle {
  position: absolute;
  width: 4px;
  height: 4px;
  background: var(--butter);
  box-shadow: 0 -5px 0 -1px var(--butter), 0 5px 0 -1px var(--butter),
    -5px 0 0 -1px var(--butter), 5px 0 0 -1px var(--butter);
  animation: spark-twinkle 2.4s steps(2, end) infinite;
}

.sp-1 { right: 424px; top: 58px; }
.sp-2 { right: 262px; top: 158px; animation-delay: 0.8s; }
.sp-3 { right: 132px; top: 128px; animation-delay: 1.5s; }

@keyframes spark-twinkle {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.15; }
}

/* 地面：浅草绿地带 —— 树、猫都站在它上面，"站着"比"悬空"像个世界 */
.ground {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 10px;
  background: #cfe3bd;
  box-shadow: inset 0 3px 0 #bcd6a8;
}

.critter {
  position: absolute;
}

/* 热气球：全场最大角色，慢慢横漂（steps(6) = 一格一格挪，不滑） */
.crit-balloon {
  right: 92px;
  top: 42px;
  width: 58px;
  animation: balloon-drift 9s steps(6, end) infinite alternate;
}

@keyframes balloon-drift {
  0% { transform: translate(0, 0); }
  100% { transform: translate(-14px, 5px); }
}

.crit-ghost {
  right: 300px;
  top: 52px;
  width: 32px;
  animation: crit-float 3.2s steps(2, end) infinite;
}

@keyframes crit-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

/* 树 + 猫作伴：猫从贴角的孤儿位挪到树边（旧值 right:64 bottom:26 离谁都不挨着） */
.crit-tree {
  right: 236px;
  bottom: 6px;
  width: 48px;
}

.crit-cat {
  right: 190px;
  bottom: 12px;
  width: 38px;
}

/* 摊位：右下空地的点题主角，72px 比猫大两号 —— 场景的"目的地感"靠它 */
.crit-stall {
  right: 36px;
  bottom: 8px;
  width: 72px;
}

/* 小花：4px 黄油花心 + 四枚粉瓣（box-shadow 十字） */
.flower {
  position: absolute;
  width: 4px;
  height: 4px;
  background: var(--butter);
  box-shadow: -4px 0 #ef6a80, 4px 0 #ef6a80, 0 -4px #ef6a80, 0 4px #ef6a80;
}

.fl-1 {
  right: 150px;
  bottom: 16px;
}

.fl-2 {
  right: 300px;
  bottom: 18px;
}

@media (max-width: 620px) {
  .hero-scene {
    display: none;
  }
}

.hero-title {
  position: relative;
  color: var(--ink);
  font-size: 32px;
  font-weight: 900;
  /* 中文大标题拉开字距 = 招牌字；像素面板里的标题必须"摆得正" */
  letter-spacing: 0.12em;
}

/* 标题下的黄油底杠：实心一块 + 深一档的边，直角不歪 —— 荧光笔在像素世界里就长这样 */
.hero-title::after {
  content: "";
  display: block;
  width: 132px;
  height: 7px;
  margin-top: 10px;
  background: var(--butter);
  box-shadow: 0 2px 0 var(--butter-deep);
}

.hero-sub {
  position: relative;
  margin: 12px 0 24px;
  color: var(--ink-soft);
  font-size: 14px;
}

.hero-search {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  width: min(560px, 100%);
  padding: 6px 6px 6px 16px;
  background: var(--paper);
  border: 3px solid var(--ink);
  border-radius: 2px;
  box-shadow: 0 4px 0 var(--shadow);
}

.hero-search :deep(.el-input__wrapper) {
  box-shadow: none !important;
  padding: 0;
}

.hero-search :deep(.el-input__inner) {
  height: 34px;
}

/* 搜索=粉色动作牌：按下去吃掉 3px 硬影（全局按钮已带按压，这里只补配色） */
.hero-go {
  flex-shrink: 0;
  --el-button-bg-color: var(--pink);
  --el-button-border-color: var(--ink);
  --el-button-hover-bg-color: #ffa0b2;
  --el-button-hover-border-color: var(--ink);
  --el-button-text-color: #fff;
  --btn-3d: var(--pink-deep);
  border: 2px solid var(--ink) !important;
  font-weight: 800;
  letter-spacing: 0.1em;
  padding: 9px 22px;
}

.hero-quick {
  position: relative;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}

.quick-label {
  color: var(--ink-soft);
  font-size: 12px;
}

/* 大家都在找：和 cat-chip 同一种小贴纸，浅底描边硬影 —— 面板里外一个字谜体系 */
.quick-key {
  border: 2px solid var(--ink);
  cursor: pointer;
  padding: 3px 12px;
  border-radius: 2px;
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  color: var(--ink);
  background: var(--paper);
  box-shadow: 0 3px 0 var(--shadow);
  transition: transform 0.06s ease, box-shadow 0.06s ease, background 0.12s ease;
}

.quick-key:hover {
  background: var(--butter);
}

.quick-key:active {
  transform: translateY(3px);
  box-shadow: 0 0 0 var(--shadow);
}

/* 分类横条兼结果计数 */
.cat-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 4px;
}

/* 校区行与分类行同构，只是多给一点行间距把两个维度拉开 */
.campus-bar {
  margin-bottom: 10px;
}

.bar-label {
  color: var(--muted);
  font-size: 12px;
  flex-shrink: 0;
}

/* 筛选 chip 与全局 .chip 同语言：这里只是页面别名（保留 cat-chip 类名不动模板） */
.cat-chip {
  border: 2px solid var(--ink);
  cursor: pointer;
  padding: 4px 14px;
  border-radius: 2px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  color: var(--ink);
  background: var(--paper);
  box-shadow: 0 3px 0 var(--shadow);
  transition: transform 0.06s ease, box-shadow 0.06s ease, background 0.12s ease;
}

.cat-chip:hover {
  background: #fdf6df;
}

.cat-chip:active {
  transform: translateY(3px);
  box-shadow: 0 0 0 var(--shadow);
}

.cat-chip.on {
  background: var(--pink);
  color: #fff;
  box-shadow: 0 3px 0 var(--pink-deep);
}

.cat-chip.on:active {
  box-shadow: 0 0 0 var(--pink-deep);
}

/* "N 件在售"交给 VT323：数字是这块的唯一主角 */
.cat-count {
  margin-left: auto;
  color: var(--ink-soft);
  font-size: 13px;
}

.cat-count.num {
  font-family: var(--font-num);
  font-size: 19px;
  letter-spacing: 0.02em;
}

@media (max-width: 620px) {
  .hero {
    padding: 30px 22px 26px;
  }

  .hero-title {
    font-size: 26px;
  }

  .cat-count {
    flex-basis: 100%;
    margin-left: 0;
  }
}
</style>
