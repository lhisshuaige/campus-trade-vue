<template>
  <div>
    <h2 class="page-title">{{ isEdit ? '编辑商品' : '发布商品' }}</h2>

    <el-card shadow="never" style="max-width: 640px">
      <el-form :model="form" label-position="top">
        <el-form-item label="商品标题" required>
          <el-input v-model="form.title" maxlength="200" show-word-limit placeholder="请输入标题" />
        </el-form-item>

        <!-- 校区紧跟标题：面交场景里这是买家第一个要确认的信息，也是列表徽章与筛选 chips 的数据源。
             chips 替代原生 radio：36px+ 的按压块在手机上比小圆圈好点，选中态=粉色牌也和筛选页一致 -->
        <el-form-item label="所在校区" required>
          <div class="chip-row">
            <button
              v-for="cp in GOODS_CAMPUSES"
              :key="cp"
              type="button"
              class="chip"
              :class="{ on: form.campus === cp }"
              @click="form.campus = cp"
            >{{ cp }}</button>
          </div>
        </el-form-item>

        <el-form-item label="价格（元）" required>
          <el-input-number
            v-model="form.price"
            :min="0"
            :precision="2"
            :step="1"
            :max="99999999.99"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="期望成交价（选填，低于标价视为可议价）">
          <el-input-number
            v-model="form.expectPrice"
            :min="0"
            :precision="2"
            :step="1"
            :max="99999999.99"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="分类" required>
          <el-select v-model="form.categoryId" placeholder="请选择分类" style="width: 100%">
            <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="成色">
          <el-select v-model="form.conditionLevel" placeholder="请选择成色" clearable style="width: 100%">
            <el-option v-for="c in GOODS_CONDITIONS" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>

        <el-form-item label="交易地点">
          <el-input v-model="form.tradeLocation" maxlength="100" placeholder="如：三食堂门口 / 快递驿站" />
        </el-form-item>

        <el-form-item label="联系方式">
          <el-input v-model="form.contact" maxlength="100" placeholder="仅登录买家可见，如微信号 / 手机号" />
        </el-form-item>

        <el-form-item label="商品描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            maxlength="2000"
            show-word-limit
            placeholder="描述一下你的商品"
          />
        </el-form-item>

        <el-form-item label="商品图片">
          <el-upload :show-file-list="false" accept="image/*" :http-request="handleUpload">
            <img v-if="form.imgUrl" :src="imgSrc(form.imgUrl)" class="upload-preview" alt="" />
            <div v-else class="upload-placeholder">
              <el-icon><Plus /></el-icon>
              <span>点击上传图片</span>
            </div>
          </el-upload>
        </el-form-item>

        <el-button type="primary" style="width: 100%" :loading="submitting" @click="submit">
          {{ isEdit ? '保存修改' : '发布' }}
        </el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getAllCategories, getGoodsDetail, addGoods, updateGoods, uploadFile } from '../api'
import { imgSrc } from '../utils'
import { GOODS_CONDITIONS, GOODS_CAMPUSES } from '../utils/constants'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!route.query.id)
const categories = ref([])
const submitting = ref(false)
const form = reactive({
  title: '',
  campus: '',
  price: 0,
  expectPrice: null,
  categoryId: null,
  conditionLevel: '',
  tradeLocation: '',
  contact: '',
  description: '',
  imgUrl: ''
})

async function handleUpload(options) {
  const fd = new FormData()
  fd.append('file', options.file)
  try {
    const url = await uploadFile(fd)
    form.imgUrl = url
    ElMessage.success('图片上传成功')
  } catch (e) {
    options.onError(e)
  }
}

async function submit() {
  if (!form.title.trim()) {
    ElMessage.warning('请输入标题')
    return
  }
  if (!form.categoryId) {
    ElMessage.warning('请选择分类')
    return
  }
  //校区必填只管新发布：编辑存量无校区商品时允许留空（后端语义是 null=不改动），
  //强制先选才能保存会把"只想改个价"挡在门外
  if (!form.campus && !isEdit.value) {
    ElMessage.warning('请选择所在校区')
    return
  }
  if (form.expectPrice != null && form.expectPrice > form.price) {
    ElMessage.warning('期望成交价不能高于标价')
    return
  }
  submitting.value = true
  try {
    const base = {
      categoryId: Number(form.categoryId),
      title: form.title.trim(),
      price: Number(form.price),
      // 校区：编辑时存量商品可能是 null，|| null 让它保持"不改动"而不是传空串被后端拒
      campus: form.campus || null,
      description: form.description,
      imgUrl: form.imgUrl || null,
      conditionLevel: form.conditionLevel || null,
      tradeLocation: form.tradeLocation || null,
      contact: form.contact || null
    }
    // 期望价与标价相同或为空视为取消议价，不单独传
    if (form.expectPrice != null && form.expectPrice < form.price) {
      base.expectPrice = Number(form.expectPrice)
    }
    if (isEdit.value) {
      await updateGoods({ id: Number(route.query.id), ...base })
      ElMessage.success('修改成功')
    } else {
      await addGoods(base)
      ElMessage.success('发布成功')
    }
    router.push('/mygoods')
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  categories.value = (await getAllCategories().catch(() => [])) || []
  if (isEdit.value) {
    const g = await getGoodsDetail(Number(route.query.id)).catch(() => null)
    if (g) {
      form.title = g.title
      form.campus = g.campus || ''
      form.price = Number(g.price)
      form.expectPrice = g.expectPrice != null && Number(g.expectPrice) < Number(g.price) ? Number(g.expectPrice) : null
      form.categoryId = g.categoryId
      form.conditionLevel = g.conditionLevel || ''
      form.tradeLocation = g.tradeLocation || ''
      form.contact = g.contact || ''
      form.description = g.description || ''
      form.imgUrl = g.imgUrl || ''
    }
  }
})
</script>

<style scoped>
/* 已传图：白框+薄荷描边的"装备完成"格子 */
.upload-preview {
  height: 120px;
  border: 3px solid #fff;
  box-shadow: 0 0 0 2px var(--mint), 3px 4px 0 var(--shadow);
  border-radius: 2px;
  object-fit: cover;
}

/* 空格子：薄荷虚线 + 站姿提示 —— 道具栏里的空格位，等你把东西放进去 */
.upload-placeholder {
  width: 160px;
  height: 120px;
  border: 3px dashed var(--mint);
  border-radius: 2px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--mint-deep);
  gap: 6px;
  cursor: pointer;
  background: rgba(88, 179, 165, 0.06);
  transition: background 0.12s ease, transform 0.06s ease;
}

.upload-placeholder:hover {
  background: rgba(88, 179, 165, 0.14);
}

.upload-placeholder:active {
  transform: translateY(2px);
}

.upload-placeholder span {
  font-size: 12px;
  font-weight: 600;
}
.page-title { --title-hl: #ffc2cd; }
</style>
