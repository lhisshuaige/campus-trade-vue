import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '../router'
import { useUserStore } from '../store/user'

const request = axios.create({
  baseURL: '/api',
  timeout: 15000
})

// 请求拦截器：自动携带 JWT
request.interceptors.request.use((config) => {
  const userStore = useUserStore()
  if (userStore.token) {
    config.headers.Authorization = 'Bearer ' + userStore.token
  }
  return config
})

// 响应拦截器：后端 HTTP 状态码与 body.code 一致，401/403/429 等走 error 分支
request.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code === 200) {
      return res.data
    }
    ElMessage.error(res.msg || '请求失败')
    return Promise.reject(new Error(res.msg || '请求失败'))
  },
  (error) => {
    const status = error.response?.status
    const data = error.response?.data
    const msg = data?.msg || '网络错误'
    if (status === 401) {
      const userStore = useUserStore()
      userStore.logout()
      ElMessage.error(msg || '登录已失效，请重新登录')
      if (router.currentRoute.value.path !== '/login') {
        router.push('/login')
      }
    } else if (status === 429) {
      ElMessage.error(msg || '操作太频繁，请稍后再试')
    } else if (status === 400 && data?.data && typeof data.data === 'object') {
      // 参数校验失败：data 为 {字段: 提示语}
      const first = Object.values(data.data)[0]
      ElMessage.error(first || msg)
    } else {
      ElMessage.error(msg)
    }
    return Promise.reject(error)
  }
)

export default request
