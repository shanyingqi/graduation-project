<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-left">
        <div class="welcome-content">
          <h1 class="welcome-title">
            <span class="logo-icon">🛒</span>
            欢迎回来
          </h1>
          <p class="welcome-subtitle">登录校园二手物品交易平台，开启您的交易之旅</p>
          <div class="features">
            <div class="feature-item">
              <i class="el-icon-shield"></i>
              <span>安全可靠</span>
            </div>
            <div class="feature-item">
              <i class="el-icon-goods"></i>
              <span>海量商品</span>
            </div>
            <div class="feature-item">
              <i class="el-icon-service"></i>
              <span>优质服务</span>
            </div>
          </div>
        </div>
        <div class="decoration-circle circle-1"></div>
        <div class="decoration-circle circle-2"></div>
        <div class="decoration-circle circle-3"></div>
      </div>

      <div class="login-right">
        <div class="login-form-wrapper">
          <h2 class="form-title">用户登录</h2>
          <p class="form-subtitle">请输入您的账号信息</p>

          <el-form :model="loginForm" :rules="rules" ref="loginForm" class="login-form">
            <el-form-item prop="username">
              <div class="input-wrapper">
                <i class="el-icon-user input-icon"></i>
                <el-input v-model="loginForm.username" placeholder="请输入用户名" prefix-icon="el-icon-user" size="large"
                  clearable></el-input>
              </div>
            </el-form-item>

            <el-form-item prop="password">
              <div class="input-wrapper">
                <i class="el-icon-lock input-icon"></i>
                <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" prefix-icon="el-icon-lock"
                  size="large" show-password @keyup.enter.native="handleLogin"></el-input>
              </div>
            </el-form-item>

            <el-form-item>
              <div class="form-options">
                <el-checkbox v-model="rememberMe">记住我</el-checkbox>
                <router-link to="/forgot-password" class="forgot-password">忘记密码？</router-link>
              </div>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" size="large" class="login-btn" :loading="loading" @click="handleLogin">
                <span v-if="!loading">登 录</span>
                <span v-else>登录中...</span>
              </el-button>
            </el-form-item>
          </el-form>

          <div class="register-link">
            还没有账号？
            <router-link to="/register" class="link">立即注册</router-link>
          </div>
          <div class="register-link">
            <router-link to="/home" class="link">首页</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import auth from '@/utils/auth'
import { loadRememberedLogin, saveRememberedLogin } from '@/utils/loginRemember'
import http from '@/utils/request'

export default {
  name: 'Login',
  data() {
    return {
      loginForm: {
        username: '',
        password: ''
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于 6 个字符', trigger: 'blur' }
        ]
      },
      rememberMe: false,
      loading: false
    }
  },
  created() {
    const saved = loadRememberedLogin()
    this.rememberMe = saved.remember
    if (saved.username) {
      this.loginForm.username = saved.username
    }
  },
  methods: {
    handleLogin() {
      this.$refs.loginForm.validate((valid) => {
        if (valid) {
          this.loading = true
          http.post('/weChat/weChatLogin', this.loginForm)
            .then(res => {
              if (res.data.code === 0) {
                const { token, userDO } = res.data
                auth.setToken(token)
                auth.setUser(userDO)
                saveRememberedLogin(this.rememberMe, this.loginForm.username)
                this.$message.success('登录成功！')
                const redirect = this.$route.query.redirect
                this.$router.push(redirect && redirect !== '/login' ? redirect : '/home')
              } else {
                this.$message.error(res.data.msg || '登录失败')
              }
            })
            .catch(err => {
              console.error('登录失败', err)
              if (err.response && err.response.data) {
                this.$message.error(err.response.data.msg || '登录失败')
              } else {
                this.$message.error('网络错误，登录失败')
              }
            })
            .finally(() => {
              this.loading = false
            })
        }
      })
    }
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.login-container {
  width: 100%;
  max-width: 1000px;
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  display: flex;
  min-height: 600px;
}

.login-left {
  flex: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 60px 50px;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.welcome-content {
  position: relative;
  z-index: 2;
  color: white;
}

.welcome-title {
  font-size: 36px;
  font-weight: 700;
  margin: 0 0 20px 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  font-size: 42px;
}

.welcome-subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin: 0 0 40px 0;
  line-height: 1.6;
}

.features {
  display: flex;
  gap: 30px;
  flex-wrap: wrap;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  opacity: 0.95;
}

.feature-item i {
  font-size: 24px;
}

.decoration-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.circle-1 {
  width: 300px;
  height: 300px;
  top: -100px;
  right: -100px;
}

.circle-2 {
  width: 200px;
  height: 200px;
  bottom: -50px;
  left: -50px;
}

.circle-3 {
  width: 150px;
  height: 150px;
  top: 50%;
  right: 20%;
}

.login-right {
  flex: 1;
  padding: 60px 50px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-form-wrapper {
  width: 100%;
  max-width: 380px;
}

.form-title {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 8px 0;
}

.form-subtitle {
  font-size: 14px;
  color: #888;
  margin: 0 0 40px 0;
}

.login-form {
  margin-top: 30px;
}

.input-wrapper {
  position: relative;
}

.input-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
  color: #999;
  z-index: 1;
}

.login-form>>>.el-input__inner {
  border-radius: 12px;
  height: 50px;
  padding-left: 45px;
  border: 2px solid #e8e8e8;
  transition: all 0.3s ease;
  font-size: 15px;
}

.login-form>>>.el-input__inner:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.forgot-password {
  color: #667eea;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s ease;
}

.forgot-password:hover {
  color: #764ba2;
}

.login-btn {
  width: 100%;
  height: 50px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

.divider {
  text-align: center;
  margin: 30px 0;
  position: relative;
  color: #999;
  font-size: 14px;
}

.divider::before,
.divider::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 30%;
  height: 1px;
  background: #e8e8e8;
}

.divider::before {
  left: 0;
}

.divider::after {
  right: 0;
}

.social-login {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 30px;
}

.social-btn {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 2px solid #e8e8e8;
  background: white;
  font-size: 22px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.social-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.social-btn.wechat {
  color: #07c160;
  border-color: #07c160;
}

.social-btn.wechat:hover {
  background: #07c160;
  color: white;
}

.social-btn.qq {
  color: #12b7f5;
  border-color: #12b7f5;
}

.social-btn.qq:hover {
  background: #12b7f5;
  color: white;
}

.social-btn.weibo {
  color: #e6162d;
  border-color: #e6162d;
}

.social-btn.weibo:hover {
  background: #e6162d;
  color: white;
}

.register-link {
  text-align: center;
  color: #666;
  font-size: 14px;
}

.link {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
  margin-left: 5px;
  transition: color 0.3s ease;
}

.link:hover {
  color: #764ba2;
}
</style>
