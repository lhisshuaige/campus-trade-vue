import request from './request'

// ==================== 用户 ====================
export const register = (data) => request.post('/user/register', data)
export const sendEmailCode = (email) => request.post('/user/email/code', { email })
export const login = (data) => request.post('/user/login', data)
export const logout = () => request.post('/user/logout')
export const logoutAll = () => request.post('/user/logoutAll')
export const getUserInfo = () => request.get('/user/info')
export const updateUser = (data) => request.post('/user/update', data)
export const changePassword = (data) => request.post('/user/changePassword', data)
export const getUserProfile = (userId) => request.get(`/user/profile/${userId}`)

// ==================== 分类 ====================
export const getAllCategories = () => request.get('/category/getAll')
export const addCategory = (data) => request.post('/category/add', data)
export const updateCategory = (data) => request.post('/category/update', data)
export const deleteCategory = (id) => request.delete('/category/delete', { params: { id } })

// ==================== 商品 ====================
export const getGoods = (params) => request.get('/goods/getAll', { params })
export const getGoodsDetail = (id) => request.get('/goods/getDetail', { params: { id } })
export const getCollectRank = (limit = 10) =>
  request.get('/goods/getCollectRank', { params: { limit } })
export const addGoods = (data) => request.post('/goods/add', data)
export const updateGoods = (data) => request.post('/goods/update', data)
export const changeGoodsStatus = (id, status) =>
  request.put('/goods/changeStatus', null, { params: { id, status } })
export const deleteGoods = (id) => request.delete('/goods/delete', { params: { id } })
export const getMyGoods = (params) => request.get('/goods/getAllByOwner', { params })

// ==================== 收藏 ====================
export const addCollect = (goodsId) => request.post('/collect/add', { goodsId })
export const cancelCollect = (goodsId) => request.delete('/collect/cancel', { data: { goodsId } })
export const isCollect = (id) => request.get('/collect/isCollect', { params: { id } })
export const getCollectList = (params) => request.get('/collect/mylist', { params })

// ==================== 评论 ====================
export const addComment = (data) => request.post('/comment/add', data)
export const deleteComment = (id) => request.delete('/comment/delete', { params: { id } })
export const getCommentList = (params) => request.get('/comment/list', { params })
// 楼中楼展开：id 是【顶层评论】id，返回该楼全部回复（时间正序分页）
export const getCommentReplies = (params) => request.get('/comment/replies', { params })

// ==================== 订单 ====================
export const createOrder = (goodsId) => request.post('/order/create', { goodsId })
export const getOrderDetail = (id) => request.get('/order/getDetail', { params: { id } })
export const confirmOrder = (id) => request.put('/order/confirm', null, { params: { id } })
export const completeOrder = (id) => request.put('/order/complete', null, { params: { id } })
export const cancelOrder = (id) => request.put('/order/cancel', null, { params: { id } })
export const deleteCancelledOrder = (id) => request.delete('/order/deleteCancelled', { params: { id } })
export const getBuyOrders = (params) => request.get('/order/myBuyOrders', { params })
export const getSellOrders = (params) => request.get('/order/mySellOrders', { params })

// ==================== 站内信 ====================
export const getNoticePage = (params) => request.get('/notice/myPage', { params })
// type 可选（order/comment/collect/system）："我卖出"标签的来单红点只数 order 类
export const getUnreadCount = (params) => request.get('/notice/unreadCount', { params })
export const readNotice = (id) => request.put('/notice/read', null, { params: { id } })
export const readAllNotices = (params) => request.put('/notice/readAll', null, { params })

// ==================== 私信 ====================
export const sendMsg = (data) => request.post('/message/send', data)
export const getConversations = (params) => request.get('/message/conversations', { params })
export const getMsgPage = (params) => request.get('/message/page', { params })
export const getMsgUnread = () => request.get('/message/unreadCount')
export const readConversation = (peerId) => request.put('/message/read', null, { params: { peerId } })
export const getDmState = (peerId) => request.get('/message/state', { params: { peerId } })
export const blockUser = (userId) => request.post('/message/block', null, { params: { userId } })
export const unblockUser = (userId) => request.post('/message/unblock', null, { params: { userId } })
export const getBlockList = () => request.get('/message/blockedList')

// ==================== 举报 ====================
export const addReport = (data) => request.post('/report/add', data)

// ==================== 文件上传 ====================
export const uploadFile = (formData) => request.post('/file/upload', formData)

// ==================== 管理员：用户 ====================
export const adminUserPage = (params) => request.get('/admin/user/page', { params })
export const adminGetUser = (userId) => request.get(`/admin/user/${userId}`)
export const adminChangeUserStatus = (userId, status) =>
  request.put('/admin/user/status', null, { params: { userId, status } })

// ==================== 管理员：商品 ====================
export const adminGoodsPage = (params) => request.get('/admin/goods/page', { params })
export const adminChangeGoodsStatus = (id, status) =>
  request.put('/admin/goods/status', null, { params: { id, status } })

// ==================== 管理员：评论 ====================
export const adminCommentPage = (params) => request.get('/admin/comment/page', { params })
export const adminDeleteComment = (id) => request.delete('/admin/comment/delete', { params: { id } })

// ==================== 管理员：举报 ====================
export const adminReportPage = (params) => request.get('/admin/report/page', { params })
export const adminHandleReport = (id, accept) =>
  request.put('/admin/report/handle', null, { params: { id, accept } })

// ==================== 管理员：订单 ====================
export const adminOrderPage = (params) => request.get('/admin/order/page', { params })

// ==================== 管理员：操作日志 ====================
export const adminLogPage = (params) => request.get('/admin/log/page', { params })

// ==================== 统计 ====================
export const getOverview = () => request.get('/statistics/overview')
export const getCategoryGoods = () => request.get('/statistics/categoryGoods')
export const getGoodsStatus = () => request.get('/statistics/goodsStatus')
export const getHotGoods = (limit) => request.get('/statistics/hotGoods', { params: { limit } })
export const getPriceRange = () => request.get('/statistics/priceRange')
export const getUserGoodsRank = (limit) =>
  request.get('/statistics/userGoodsRank', { params: { limit } })
