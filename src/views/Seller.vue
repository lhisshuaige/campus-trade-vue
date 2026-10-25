<template>
  <div v-loading="loading">
    <el-card shadow="never" class="seller-head">
      <div class="head-flex">
        <div class="seller-info">
          <el-avatar :size="56" :src="seller.avatar || ''">
            {{ (seller.nickname || seller.username || '?').charAt(0) }}
          </el-avatar>
          <div>
            <div class="seller-name">{{ displayName(seller) }}</div>
            <div class="seller-meta">共 {{ total }} 件在售商品</div>
          </div>
        </div>
        <el-button v-if="canDm" type="primary" plain @click="dmSeller">发私信</el-button>
      </div>
    </el-card>

    <h3 class="section-title">在售商品</h3>

    <div class="goods-grid">
      <el-card
        v-for="g in list"
        :key="g.id"
        class="goods-card"
        shadow="never"
        :body-style="{ padding: '12px' }"
        @click="openDetail(g.id)"
      >
        <div class="thumb-wrap">
          <img v-if="g.imgUrl" :src="imgSrc(g.imgUrl)" class="thumb" alt="" />
          <!-- 无图彩纸同市场页语言；这页没加载分类表，首字直接取标题 -->
          <div v-else class="thumb-ph" :class="['ph-a', 'ph-b', 'ph-c', 'ph-d'][g.id % 4]">
            <span class="ph-letter">{{ (g.title || '集').trim().charAt(0) }}</span>
          </div>
          <span v-if="g.campus" class="img-badge campus">{{ g.campus }}</span>
        </div>
        <div class="g-title">{{ g.title }}</div>
        <div class="g-foot">
          <span class="g-price">￥{{ money(g.price) }}</span>
          <span class="g-collect">在售</span>
        </div>
      </el-card>
    </div>

    <el-empty v-if="!loading && !list.length" description="该卖家暂无在售商品" />

    <GoodsDetail v-model:visible="detailVisible" :goods-id="detailId" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getUserProfile, getGoods } from '../api'
import { money, imgSrc, displayName } from '../utils'
import { useUserStore } from '../store/user'
import GoodsDetail from '../components/GoodsDetail.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const seller = ref({})
const list = ref([])
const total = ref(0)
const detailVisible = ref(false)
const detailId = ref(null)

const sellerId = computed(() => seller.value.id ?? Number(route.params.id))
//浏览者就是卖家本人时不展示"发私信"（后端也拒绝自己给自己发）
const canDm = computed(() => userStore.isLogin && userStore.user?.id !== sellerId.value)

function dmSeller() {
  router.push(`/chat/${sellerId.value}`)
}

async function load() {
  loading.value = true
  try {
    const id = Number(route.params.id)
    const [profile, page] = await Promise.all([
      getUserProfile(id).catch(() => ({})),
      getGoods({ userId: id, pageNum: 1, pageSize: 12 }).catch(() => ({ records: [], total: 0 }))
    ])
    seller.value = profile || {}
    list.value = page.records || []
    total.value = Number(page.total) || 0
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    loading.value = false
  }
}

function openDetail(id) {
  detailId.value = id
  detailVisible.value = true
}

onMounted(load)
</script>

<style scoped>
.seller-head {
  margin-bottom: 16px;
}

.head-flex {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.seller-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.seller-name {
  font-size: 18px;
  font-weight: 600;
}

.seller-meta {
  color: #909399;
  font-size: 13px;
  margin-top: 4px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
}
</style>
