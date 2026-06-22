<template>
  <div class="layout-container">
    <el-container>
      <el-header class="header">
        <div class="header-content">
          <div class="logo" @click="$router.push('/home')">
            <i class="logo-icon">🛒</i>
            <span>校园二手物品交易平台</span>
          </div>
          <el-menu :default-active="activeMenu" mode="horizontal" router class="nav-menu" background-color="transparent"
            text-color="#fff" active-text-color="#ffd700">
            <el-menu-item index="/home">
              <i class="el-icon-s-home"></i>
              首页
            </el-menu-item>
            <el-menu-item index="/news">
              <i class="el-icon-document"></i>
              新闻
            </el-menu-item>
            <el-menu-item index="/products">
              <i class="el-icon-goods"></i>
              商品
            </el-menu-item>
            <el-menu-item index="/merchants">
              <i class="el-icon-s-shop"></i>
              商家
            </el-menu-item>
          </el-menu>
          <div class="header-right">
            <template v-if="isLoggedIn">
              <div class="cart-icon-wrapper" @click="goToCart">
                <el-badge class="cart-badge">
                  <i class="el-icon-shopping-cart-2"></i>
                </el-badge>
              </div>
            </template>
            <template v-if="isLoggedIn">
              <div class="user-menu">
                <el-dropdown trigger="click">
                  <div class="user-info">
                    <el-avatar :size="36" :src="userAvatar" class="user-avatar"></el-avatar>
                    <span class="user-name">{{ userName }}</span>
                    <i class="el-icon-arrow-down"></i>
                  </div>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item @click.native="goToMine">
                      <i class="el-icon-user"></i>
                      个人中心
                    </el-dropdown-item>
                    <el-dropdown-item divided @click.native="logout">
                      <i class="el-icon-switch-button"></i>
                      退出登录
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </div>
            </template>
            <template v-else>
              <div class="auth-buttons">
                <el-button class="auth-btn login-btn" @click="$router.push('/login')">
                  <i class="el-icon-user"></i>
                  登录
                </el-button>
                <el-button class="auth-btn register-btn" type="primary" @click="$router.push('/register')">
                  <i class="el-icon-edit-outline"></i>
                  注册
                </el-button>
              </div>
            </template>
          </div>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
      <el-footer class="footer">
        <div class="footer-content">
          <div class="footer-section footer-about">
            <div class="footer-logo">
              <span class="logo-icon">🛒</span>
              <span class="logo-text">校园二手物品交易平台</span>
            </div>
            <p class="footer-desc">
              校园二手物品交易平台，致力于为用户提供安全、便捷、高效的二手交易服务。
              我们严格审核每一件商品，保障您的交易安全。
            </p>
            <div class="social-links">
              <router-link to="/news" class="social-link" title="平台资讯">
                <i class="el-icon-s-weixin"></i>
              </router-link>
              <router-link to="/mine/consultations" class="social-link" title="咨询记录">
                <i class="el-icon-s-qq"></i>
              </router-link>
              <router-link to="/mine/profile" class="social-link" title="个人中心">
                <i class="el-icon-s-weibo"></i>
              </router-link>
            </div>
          </div>

          <div class="footer-section footer-links">
            <h3 class="footer-title">快速链接</h3>
            <ul class="footer-list">
              <li><router-link to="/home">首页</router-link></li>
              <li><router-link to="/products">商品信息</router-link></li>
              <li><router-link to="/products">商品推荐</router-link></li>
              <li><router-link to="/news">新闻公告</router-link></li>
              <li><router-link to="/merchants">商家信息</router-link></li>
            </ul>
          </div>

          <div class="footer-section footer-help">
            <h3 class="footer-title">帮助中心</h3>
            <ul class="footer-list">
              <li><router-link to="/docs/buying">购买指南</router-link></li>
              <li><router-link to="/docs/selling">出售指南</router-link></li>
              <li><router-link to="/docs/rules">交易规则</router-link></li>
              <li><router-link to="/docs/faq">常见问题</router-link></li>
              <li><router-link to="/docs/contact">联系客服</router-link></li>
            </ul>
          </div>

          <div class="footer-section footer-contact">
            <h3 class="footer-title">联系我们</h3>
            <ul class="footer-list contact-list">
              <li>
                <i class="el-icon-phone-outline"></i>
                <a href="tel:15776950577">客服热线：15776950577</a>
              </li>
              <li>
                <i class="el-icon-message"></i>
                <a href="mailto:27178811@qq.com">客服邮箱：27178811@qq.com</a>
              </li>
              <li>
                <i class="el-icon-location-outline"></i>
                <span>工作时间：9:00 - 21:00</span>
              </li>
              <li>
                <i class="el-icon-office-building"></i>
                <span>公司地址：黑龙江省哈尔滨市黑龙江科技大学</span>
              </li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <div class="bottom-links">
            <router-link to="/docs/agreement">用户协议</router-link>
            <span class="separator">|</span>
            <router-link to="/docs/privacy">隐私政策</router-link>
            <span class="separator">|</span>
            <router-link to="/docs/disclaimer">免责声明</router-link>
          </div>
          <div class="copyright">
            <p>校园二手物品交易平台 版权所有 | 用心服务每一位用户</p>
            <p class="icp"></p>
          </div>
        </div>
      </el-footer>
    </el-container>
  </div>
</template>

<script>
import auth from '@/utils/auth'

export default {
  name: 'Layout',
  data() {
    return {
      cartCount: 0
    }
  },
  computed: {
    activeMenu() {
      return this.$route.path
    },
    isLoggedIn() {
      return auth.isAuthenticated()
    },
    userName() {
      const userDO = auth.getUser()
      return userDO ? userDO.name : ''
    },
    userAvatar() {
      const userDO = auth.getUser()
      if (userDO && userDO.imgUrl) {
        const url = userDO.imgUrl
        if (url.startsWith('http')) return url
        return `${import.meta.env.VITE_ASSET_BASE_URL || ''}${url}`
      }
      return 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534b55b7ab.jpeg'
    }
  },
  created() {
    this.loadCartCount()
  },
  methods: {
    loadCartCount() {
      const cartCount = localStorage.getItem('cartCount') || '0'
      this.cartCount = parseInt(cartCount)
    },
    goToCart() {
      this.$router.push('/cart')
    },
    goToMine() {
      this.$router.push('/mine')
    },
    logout() {
      this.$confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('退出成功')
        auth.logout()
      }).catch(() => { })
    }
  }
}
</script>

<style scoped>
.layout-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 0;
  height: 70px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.3);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
}

.logo {
  font-size: 24px;
  font-weight: bold;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: transform 0.3s ease;
}

.logo:hover {
  transform: scale(1.05);
}

.logo-icon {
  font-size: 32px;
}

.nav-menu {
  flex: 1;
  margin: 0 40px;
  border: none;
}

.nav-menu>>>.el-menu-item {
  font-size: 15px;
  font-weight: 500;
  border-bottom: 2px solid transparent;
  transition: all 0.3s ease;
}

.nav-menu>>>.el-menu-item:hover {
  background: rgba(255, 255, 255, 0.1) !important;
}

.nav-menu>>>.el-menu-item.is-active {
  border-bottom-color: #ffd700;
  background: rgba(255, 255, 255, 0.1) !important;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
  color: #fff;
}

.cart-icon-wrapper {
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.cart-icon-wrapper:hover {
  background: rgba(255, 255, 255, 0.2);
}

.cart-icon-wrapper .el-icon-shopping-cart-2 {
  font-size: 26px;
}

.cart-badge>>>.el-badge__content {
  background: #ff6b6b;
  border: none;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.15);
  transition: all 0.3s ease;
}

.user-info:hover {
  background: rgba(255, 255, 255, 0.25);
}

.user-avatar {
  border: 2px solid rgba(255, 255, 255, 0.5);
}

.user-name {
  font-size: 14px;
  font-weight: 500;
}

.auth-buttons {
  display: flex;
  gap: 12px;
}

.auth-btn {
  border-radius: 25px;
  padding: 10px 24px;
  font-weight: 500;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.login-btn {
  background: rgba(255, 255, 255, 0.15);
  color: white;
  border-color: rgba(255, 255, 255, 0.3);
}

.login-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  color: white;
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
}

.register-btn {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
  border: none;
  box-shadow: 0 4px 15px rgba(238, 90, 36, 0.4);
}

.register-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(238, 90, 36, 0.5);
}

.main-content {
  margin-top: 70px;
  padding: 30px;
  max-width: 1400px;
  width: 100%;
  margin-left: auto;
  margin-right: auto;
  flex: 1;
}

.footer {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  color: #fff;
  padding: 0;
  margin-top: auto;
}

.footer-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 60px 30px 40px;
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1.2fr;
  gap: 50px;
}

.footer-section {
  min-width: 0;
}

.footer-about {
  padding-right: 30px;
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.footer-logo .logo-icon {
  font-size: 36px;
}

.footer-logo .logo-text {
  font-size: 22px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.footer-desc {
  font-size: 14px;
  color: #a0a0a0;
  line-height: 1.8;
  margin: 0 0 24px 0;
}

.social-links {
  display: flex;
  gap: 12px;
}

.social-link {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  text-decoration: none;
  font-size: 20px;
  transition: all 0.3s ease;
}

.social-link:hover {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.footer-title {
  font-size: 17px;
  font-weight: 600;
  margin-bottom: 24px;
  color: #fff;
  position: relative;
  padding-bottom: 12px;
}

.footer-title::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 40px;
  height: 3px;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 2px;
}

.footer-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-list li {
  margin-bottom: 14px;
}

.footer-list a {
  color: #a0a0a0;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.3s ease;
  display: inline-block;
}

.footer-list a:hover {
  color: #667eea;
  transform: translateX(5px);
}

.contact-list li {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  color: #a0a0a0;
  font-size: 14px;
  line-height: 1.6;
}

.contact-list i {
  font-size: 18px;
  color: #667eea;
  flex-shrink: 0;
  margin-top: 2px;
}

.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: 24px 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.bottom-links {
  display: flex;
  align-items: center;
  gap: 16px;
}

.bottom-links a {
  color: #888;
  text-decoration: none;
  font-size: 13px;
  transition: color 0.3s ease;
}

.bottom-links a:hover {
  color: #667eea;
}

.separator {
  color: #555;
}

.copyright {
  text-align: right;
}

.copyright p {
  margin: 0;
  font-size: 13px;
  color: #888;
  line-height: 1.8;
}

.copyright .icp {
  font-size: 12px;
  color: #666;
}

@media (max-width: 1200px) {
  .footer-content {
    grid-template-columns: 1fr 1fr;
    gap: 40px;
  }
}

@media (max-width: 768px) {
  .footer-content {
    grid-template-columns: 1fr;
    gap: 40px;
  }

  .footer-bottom {
    flex-direction: column;
    text-align: center;
  }

  .copyright {
    text-align: center;
  }
}
</style>
