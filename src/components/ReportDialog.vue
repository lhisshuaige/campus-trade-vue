<template>
  <el-dialog
    :model-value="visible"
    title="举报"
    width="420px"
    @update:model-value="(v) => emit('update:visible', v)"
  >
    <div class="target-tip">
      举报{{ targetType === 'goods' ? '商品' : '评论'
      }}<template v-if="targetSummary">：{{ targetSummary }}</template>
    </div>
    <el-input
      v-model="reason"
      type="textarea"
      :rows="4"
      maxlength="500"
      show-word-limit
      placeholder="请说明举报原因（最多 500 字）"
    />
    <template #footer>
      <el-button @click="emit('update:visible', false)">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="submit">提交举报</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { addReport } from '../api'

const props = defineProps({
  visible: { type: Boolean, default: false },
  targetType: { type: String, default: 'goods' },
  targetId: { type: Number, default: null },
  targetSummary: { type: String, default: '' }
})
const emit = defineEmits(['update:visible'])

const reason = ref('')
const submitting = ref(false)

watch(
  () => props.visible,
  (v) => {
    if (v) reason.value = ''
  }
)

async function submit() {
  if (!reason.value.trim()) {
    ElMessage.warning('请填写举报原因')
    return
  }
  submitting.value = true
  try {
    await addReport({
      targetType: props.targetType,
      targetId: props.targetId,
      reason: reason.value.trim()
    })
    ElMessage.success('举报已提交，请等待管理员处理')
    emit('update:visible', false)
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.target-tip {
  margin-bottom: 10px;
  font-size: 13px;
  color: #606266;
  word-break: break-all;
}
</style>
