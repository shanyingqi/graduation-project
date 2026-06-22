<template>
  <div class="mine">
    <div class="mine-header">
      <div class="user-info-card">
        <div class="user-avatar-wrapper">
          <el-avatar :size="80" :src="userAvatar" class="user-avatar"></el-avatar>
          <div class="user-level">
            <i class="el-icon-medal"></i>
          </div>
        </div>
        <div class="user-detail">
          <h2 class="user-name">{{ userName }}</h2>
          <p class="user-desc">欢迎回来，继续您的交易之旅</p>
          <div class="user-stats" v-loading="statsLoading">
            <div class="stat-item">
              <span class="stat-num">{{ stats.favorites }}</span>
              <span class="stat-label">收藏</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <span class="stat-num">{{ stats.products }}</span>
              <span class="stat-label">我的商品</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <span class="stat-num">{{ stats.orders }}</span>
              <span class="stat-label">购买订单</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="mine-container">
      <el-container class="mine-inner">
        <el-aside width="240px" class="mine-aside">
          <div class="menu-wrapper">
            <el-menu :default-active="activeMenu" :default-openeds="defaultOpeneds" router class="mine-menu"
              background-color="transparent" text-color="#606266" active-text-color="#667eea">
              <el-menu-item index="/mine/favorites">
                <div class="menu-item-content">
                  <i class="el-icon-star-on menu-icon"></i>
                  <span>我的收藏</span>
                </div>
              </el-menu-item>
              <el-menu-item index="/mine/products">
                <div class="menu-item-content">
                  <i class="el-icon-goods menu-icon"></i>
                  <span>我的商品</span>
                </div>
              </el-menu-item>
              <el-menu-item index="/mine/reviews">
                <div class="menu-item-content">
                  <i class="el-icon-chat-line-square menu-icon"></i>
                  <span>我的评价</span>
                </div>
              </el-menu-item>
              <el-menu-item index="/mine/messages">
                <div class="menu-item-content">
                  <i class="el-icon-message menu-icon"></i>
                  <span>消息中心</span>
                  <span v-if="messageUnreadCount > 0" class="menu-unread-dot"></span>
                </div>
              </el-menu-item>
              <el-menu-item index="/mine/consultations">
                <div class="menu-item-content">
                  <i class="el-icon-chat-dot-round menu-icon"></i>
                  <span>咨询记录</span>
                </div>
              </el-menu-item>
              <el-submenu index="charts">
                <template slot="title">
                  <div class="menu-item-content">
                    <i class="el-icon-data-analysis menu-icon"></i>
                    <span>数据可视化</span>
                  </div>
                </template>
                <el-menu-item index="/mine/chart/MerchantProductNum" v-if="LogInUser.userType === '0'">
                  <div class="menu-item-content">
                    <i class="el-icon-s-marketing menu-icon"></i>
                    <span>商户已上架商品数量</span>
                  </div>
                </el-menu-item>
                <el-menu-item index="/mine/chart/MerchantOrderProductNum" v-if="LogInUser.userType === '0'">
                  <div class="menu-item-content">
                    <i class="el-icon-s-marketing menu-icon"></i>
                    <span>商户已售卖商品数量</span>
                  </div>
                </el-menu-item>
                <el-menu-item index="/mine/chart/MerchantTypeOrderProductNum" v-if="LogInUser.userType === '0'">
                  <div class="menu-item-content">
                    <i class="el-icon-s-marketing menu-icon"></i>
                    <span>商户售卖类型占比</span>
                  </div>
                </el-menu-item>
                <el-menu-item index="/mine/chart/TypeOrderProductNum">
                  <div class="menu-item-content">
                    <i class="el-icon-pie-chart menu-icon"></i>
                    <span>本店售卖类型占比</span>
                  </div>
                </el-menu-item>
                <el-menu-item index="/mine/chart/OrderProductNum">
                  <div class="menu-item-content">
                    <i class="el-icon-s-marketing menu-icon"></i>
                    <span>本店已售卖商品数量</span>
                  </div>
                </el-menu-item>
                <el-menu-item index="/mine/chart/MerchantRanking">
                  <div class="menu-item-content">
                    <i class="el-icon-bottom menu-icon"></i>
                    <span>商家排行榜</span>
                  </div>
                </el-menu-item>
              </el-submenu>
              <el-menu-item index="/mine/members" v-if="LogInUser.userType === '0'">
                <div class="menu-item-content">
                  <i class="el-icon-user-solid menu-icon"></i>
                  <span>用户管理</span>
                </div>
              </el-menu-item>
              <el-menu-item index="/mine/news" v-if="LogInUser.userType === '0'">
                <div class="menu-item-content">
                  <i class="el-icon-document menu-icon"></i>
                  <span>新闻管理</span>
                </div>
              </el-menu-item>
              <el-menu-item index="/mine/orders">
                <div class="menu-item-content">
                  <i class="el-icon-document menu-icon"></i>
                  <span>我的购买订单</span>
                </div>
              </el-menu-item>
              <el-menu-item index="/mine/sellOrders">
                <div class="menu-item-content">
                  <i class="el-icon-document menu-icon"></i>
                  <span>我的售卖订单</span>
                </div>
              </el-menu-item>
              <el-menu-item index="/mine/order-audit" v-if="LogInUser.userType === '0'">
                <div class="menu-item-content">
                  <i class="el-icon-s-check menu-icon"></i>
                  <span>订单审核</span>
                </div>
              </el-menu-item>
              <el-menu-item index="/mine/types" v-if="LogInUser.userType === '0'">
                <div class="menu-item-content">
                  <i class="el-icon-menu menu-icon"></i>
                  <span>类型管理</span>
                </div>
              </el-menu-item>
              <el-menu-item index="/mine/product-audit" v-if="LogInUser.userType === '0'">
                <div class="menu-item-content">
                  <i class="el-icon-s-goods menu-icon"></i>
                  <span>商品审核</span>
                </div>
              </el-menu-item>
              <el-menu-item index="/mine/profile">
                <div class="menu-item-content">
                  <i class="el-icon-user menu-icon"></i>
                  <span>个人信息</span>
                </div>
              </el-menu-item>
              <el-menu-item index="/mine/password">
                <div class="menu-item-content">
                  <i class="el-icon-lock menu-icon"></i>
                  <span>密码修改</span>
                </div>
              </el-menu-item>

              <div class="menu-divider"></div>
              <el-menu-item index="#" @click="logout" class="logout-item">
                <div class="menu-item-content">
                  <i class="el-icon-switch-button menu-icon"></i>
                  <span>退出登录</span>
                </div>
              </el-menu-item>
            </el-menu>
          </div>
        </el-aside>
        <el-main class="mine-content">
          <router-view />
        </el-main>
      </el-container>
    </div>
  </div>
</template>

<script>
import auth from '@/utils/auth'
import memberApi from '@/api/members'
import collectApi from '@/api/collects'
import productApi from '@/api/products'
import orderApi from '@/api/orders'
import messagesApi from '@/api/messages'
import { getLocalReadIds } from '@/utils/messageRead'

export default {
  name: 'Mine',
  data() {
    return {
      LogInUser: null,
      defaultOpeneds: [],
      statsLoading: false,
      userAvatar: '',
      userName: '用户',
      stats: {
        favorites: 0,
        products: 0,
        orders: 0
      },
      messageUnreadCount: 0
    }
  },
  computed: {
    activeMenu() {
      return this.$route.path
    },
    activeSubmenu() {
      const path = this.$route.path
      if (path.startsWith('/mine/chart') || path === '/mine/dashboard') {
        return 'charts'
      }
      return ''
    }
  },
  watch: {
    '$route.path'(path) {
      if (path.startsWith('/mine')) {
        this.loadMessageUnreadCount()
      }
    }
  },
  created() {
    // 如果当前在图表相关页面，自动展开数据可视化子菜单
    if (this.$route.path.startsWith('/mine/chart') || this.$route.path === '/mine/dashboard') {
      this.defaultOpeneds = ['charts']
    }

    if (!auth.isAuthenticated()) {
      this.$message.warning('请先登录')
      this.$router.push('/login')
      return
    }

    this.LogInUser = auth.getUser()
    if (this.LogInUser) {
      this.userName = this.LogInUser.name || this.LogInUser.nickname || '用户'
      if (this.LogInUser.imgUrl) {
        const url = this.LogInUser.imgUrl
        this.userAvatar = url.startsWith('http') ? url : `${import.meta.env.VITE_ASSET_BASE_URL || ''}${url}`
      }
      this.loadStats()
      this.loadMessageUnreadCount()
    }
    this.$root.$on('message-unread-changed', this.loadMessageUnreadCount)
  },
  beforeDestroy() {
    this.$root.$off('message-unread-changed', this.loadMessageUnreadCount)
  },
  methods: {
    parseTotal(res) {
      if (!res || res.data.code !== 0) return 0
      const n = res.data.total ?? res.data.count
      return Number(n) || 0
    },

    async loadStats() {
      const userId = auth.getUserId()
      if (!userId) return
      this.statsLoading = true
      try {
        const res = await memberApi.getMineStats()
        if (res.data.code === 0) {
          const d = res.data.data || res.data
          this.stats = {
            favorites: Number(d.favorites) || 0,
            products: Number(d.products) || 0,
            orders: Number(d.orders) || 0
          }
        } else {
          await this.loadStatsFallback(userId)
        }
      } catch (err) {
        console.warn('mineStats 不可用，回退分页统计', err)
        await this.loadStatsFallback(userId)
      } finally {
        this.statsLoading = false
      }
    },

    async loadStatsFallback(userId) {
      const base = { createBy: userId, page: 1, limit: 1 }
      try {
        const [favRes, prodRes, orderRes] = await Promise.all([
          collectApi.getCollectList(base),
          productApi.getProductsList(base),
          orderApi.getOrderList(base)
        ])
        this.stats = {
          favorites: this.parseTotal(favRes),
          products: this.parseTotal(prodRes),
          orders: this.parseTotal(orderRes)
        }
      } catch (err) {
        console.error('加载个人中心统计失败', err)
      }
    },

    loadMessageUnreadCount() {
      const userId = auth.getUserId()
      if (!userId) return

      messagesApi
        .getMessageList({ createBy: userId, page: 1, limit: 100 })
        .then(res => {
          if (res.data.code !== 0) return
          const localRead = getLocalReadIds(userId)
          const list = res.data.data || []
          this.messageUnreadCount = list.filter(row => {
            const serverRead = row.read === true || row.read === 1
            return !(serverRead || localRead.has(String(row.id)))
          }).length
        })
        .catch(err => {
          console.warn('加载未读消息数失败', err)
        })
    },

    logout() {
      this.$confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        customClass: 'logout-confirm'
      }).then(() => {
        auth.clear()
        this.$message.success('已退出登录')
        setTimeout(() => {
          this.$router.push('/home')
        }, 500)
      }).catch(() => { })
    }
  }
}
</script>

<style scoped>
.mine {
  min-height: calc(100vh - 70px);
  background: linear-gradient(180deg, #667eea 0%, #667eea 200px, #f5f7fa 200px, #f5f7fa 100%);
  padding-bottom: 40px;
}

.mine-header {
  max-width: 1400px;
  margin: 0 auto;
  padding: 30px 30px 0;
}

.user-info-card {
  background: white;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  align-items: center;
  gap: 30px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  position: relative;
  overflow: hidden;
}

.user-info-card::before {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 300px;
  height: 100%;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
}

.user-avatar-wrapper {
  position: relative;
  flex-shrink: 0;
}

.user-avatar {
  border: 4px solid #f0f0f0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.user-level {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #ffd700 0%, #ffaa00 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
  box-shadow: 0 2px 8px rgba(255, 170, 0, 0.4);
  border: 3px solid white;
}

.user-detail {
  flex: 1;
  position: relative;
  z-index: 1;
}

.user-name {
  font-size: 26px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 8px 0;
}

.user-desc {
  font-size: 14px;
  color: #888;
  margin: 0 0 20px 0;
}

.user-stats {
  display: flex;
  align-items: center;
  gap: 30px;
}

.stat-item {
  text-align: center;
}

.stat-num {
  display: block;
  font-size: 28px;
  font-weight: 700;
  color: #667eea;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #888;
  margin-top: 4px;
}

.stat-divider {
  width: 1px;
  height: 40px;
  background: #e8e8e8;
}

.mine-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 30px;
}

.mine-inner {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
}

.mine-aside {
  background: #fafafa;
  border-right: 1px solid #e8e8e8;
}

.menu-wrapper {
  padding: 20px 0;
}

.mine-menu {
  border: none;
  background: transparent;
}

.mine-menu>>>.el-menu-item {
  margin: 0 12px 6px;
  border-radius: 10px;
  height: 50px;
  line-height: 50px;
  transition: all 0.3s ease;
}

.mine-menu>>>.el-submenu .el-menu-item {
  padding-left: 54px !important;
  height: 44px;
  line-height: 44px;
  font-size: 13px;
}

.mine-menu>>>.el-submenu__title {
  margin: 0 12px 6px;
  border-radius: 10px;
  height: 50px;
  line-height: 50px;
}

.mine-menu>>>.el-submenu__title:hover {
  background: rgba(102, 126, 234, 0.08);
}

.mine-menu>>>.el-menu-item:hover {
  background: rgba(102, 126, 234, 0.08);
}

.mine-menu>>>.el-menu-item.is-active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  color: white !important;
  font-weight: 600 !important;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3) !important;
}

.menu-item-content {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.menu-unread-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f56c6c;
  margin-left: auto;
  flex-shrink: 0;
  box-shadow: 0 0 0 2px rgba(245, 108, 108, 0.2);
}

.mine-menu>>>.el-menu-item.is-active .menu-unread-dot {
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.35);
}

.menu-icon {
  font-size: 18px;
}

.menu-divider {
  height: 1px;
  background: #e8e8e8;
  margin: 10px 20px;
}

.logout-item {
  margin-top: 10px !important;
}

.logout-item>>>.menu-item-content {
  color: #f56c6c;
}

.mine-content {
  background: white;
  min-height: 600px;
  padding: 0;
}

.logout-confirm {
  border-radius: 12px;
}

@media (max-width: 900px) {
  .user-info-card {
    flex-direction: column;
    text-align: center;
  }

  .user-stats {
    justify-content: center;
  }

  .mine-inner {
    flex-direction: column;
  }

  .mine-aside {
    width: 100% !important;
    border-right: none;
    border-bottom: 1px solid #e8e8e8;
  }

  .mine-menu>>>.el-menu-item {
    margin: 0 6px;
  }
}
</style>
