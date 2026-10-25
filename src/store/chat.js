import { defineStore } from 'pinia'
import { useUserStore } from './user'

// 私信 WebSocket 单例：全站一条下行通道，NavBar 负责随登录态 connect/disconnect。
// 写操作永远走 REST（sendMsg 在 api/index.js），这里只管"收"。
// token 放 query 是浏览器 WebSocket 构造函数的限制（带不了自定义 Header），
// 后端握手拦截器按同一套 JWT 校验链验签

// 重连退避：第 n 次断线后等 REBACKOFF_MS[min(n-1, last)]；打满后固定 30s 一直试，
// 不做"放弃重连"——用户停在页面上时，通道悄悄死了比没角标更糟
const REBACKOFF_MS = [2000, 5000, 10000, 30000]
const HEARTBEAT_MS = 25000

export const useChatStore = defineStore('chat', {
  state: () => ({
    ws: null,
    connected: false,
    unread: 0,
    // 最近一次下行推送 {fromId, msg}：Chat 页 watch 它做实时上屏；
    // 用"事件对象"而不是数组，是为了让同一条消息的重复赋值也能触发 watch
    lastEvent: null,
    _retry: 0,
    _reconnectTimer: null,
    _heartbeatTimer: null,
    _manualClose: false
  }),

  actions: {
    connect() {
      const userStore = useUserStore()
      if (!userStore.token || (this.ws && this.ws.readyState <= WebSocket.OPEN)) return
      this._manualClose = false
      const proto = location.protocol === 'https:' ? 'wss' : 'ws'
      let ws
      try {
        ws = new WebSocket(`${proto}://${location.host}/ws/chat?token=${userStore.token}`)
      } catch (e) {
        return
      }
      this.ws = ws
      ws.onopen = () => {
        this.connected = true
        this._retry = 0
        this._startHeartbeat()
      }
      ws.onmessage = (e) => this._onMessage(e)
      ws.onclose = () => {
        this.connected = false
        this._stopHeartbeat()
        this._scheduleReconnect()
      }
      // onerror 之后浏览器必然回调 onclose，重连统一走那里
      ws.onerror = () => {}
    },

    disconnect() {
      this._manualClose = true
      clearTimeout(this._reconnectTimer)
      this._stopHeartbeat()
      if (this.ws) {
        this.ws.onclose = null
        try { this.ws.close() } catch (e) { /* 已经断了 */ }
        this.ws = null
      }
      this.connected = false
      this.unread = 0
      this.lastEvent = null
      this._retry = 0
    },

    // NavBar 每 60s 用 REST 校准角标；Chat 页标已读后也回写一次权威值
    setUnread(n) {
      this.unread = Number(n) || 0
    },

    _onMessage(e) {
      if (e.data === 'pong') return
      let obj
      try {
        obj = JSON.parse(e.data)
      } catch (err) {
        return
      }
      if (obj.type === 'message' && obj.data) {
        this.unread += 1
        this.lastEvent = { fromId: obj.data.fromId, msg: obj.data }
      }
    },

    _scheduleReconnect() {
      if (this._manualClose) return
      if (!useUserStore().token) return
      const delay = REBACKOFF_MS[Math.min(this._retry, REBACKOFF_MS.length - 1)]
      this._retry += 1
      clearTimeout(this._reconnectTimer)
      this._reconnectTimer = setTimeout(() => {
        // logout 可能在退避窗口里发生：再确认一次还在登录态
        if (!this._manualClose && useUserStore().token) this.connect()
      }, delay)
    },

    _startHeartbeat() {
      this._stopHeartbeat()
      this._heartbeatTimer = setInterval(() => {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send('ping')
        }
      }, HEARTBEAT_MS)
    },

    _stopHeartbeat() {
      clearInterval(this._heartbeatTimer)
    }
  }
})
