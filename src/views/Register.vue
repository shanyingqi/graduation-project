<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-left">
        <div class="welcome-content">
          <h1 class="welcome-title">
            <span class="logo-icon">🎉</span>
            加入我们
          </h1>
          <p class="welcome-subtitle">注册校园二手物品交易平台，发现更多精彩</p>
          <div class="benefits">
            <div class="benefit-item">
              <div class="benefit-icon">">✓</div>
              <div class="benefit-text">
                <h4>免费注册</h4>
                <p>完全免费，无需付费</p>
              </div>
            </div>
            <div class="benefit-item">
              <div class="benefit-icon">✓</div>
              <div class="benefit-text">
                <h4>安全可靠</h4>
                <p>交易有保障，放心买卖</p>
              </div>
            </div>
            <div class="benefit-item">
              <div class="benefit-icon">✓</div>
              <div class="benefit-text">
                <h4>海量商品</h4>
                <p>种类丰富，任你挑选</p>
              </div>
            </div>
          </div>
        </div>
        <div class="decoration-shape shape-1"></div>
        <div class="decoration-shape shape-2"></div>
        <div class="decoration-shape shape-3"></div>
      </div>
      
      <div class="register-right">
        <div class="register-form-wrapper">
          <h2 class="form-title">创建账号</h2>
          <p class="form-subtitle">填写信息，开始您的旅程</p>
          
          <el-form :model="registerForm" :rules="rules" ref="registerForm" class="register-form">
            <el-form-item prop="username">
              <el-input
                  v-model="registerForm.username"
                  placeholder="请输入登录账号"
                  prefix-icon="el-icon-user"
                  size="large"
                  clearable
                  oninput="value=value.replace(/[^a-zA-Z]/g,'')"
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="name">
              <el-input
                v-model="registerForm.name"
                placeholder="请输入姓名"
                prefix-icon="el-icon-user"
                size="large"
                clearable
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="email">
              <el-input
                v-model="registerForm.email"
                placeholder="请输入邮箱"
                prefix-icon="el-icon-message"
                size="large"
                clearable
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="mobile">
              <el-input
                v-model="registerForm.mobile"
                placeholder="请输入手机号"
                prefix-icon="el-icon-mobile-phone"
                size="large"
                clearable
              ></el-input>
            </el-form-item>

            <el-form-item prop="liveAddress">
              <el-input
                v-model="registerForm.liveAddress"
                placeholder="请输入现居住地"
                prefix-icon="el-icon-location"
                size="large"
                clearable
              ></el-input>
            </el-form-item>

            <el-form-item prop="carNo">
              <el-input
                v-model="registerForm.carNo"
                placeholder="请输入身份证号"
                prefix-icon="el-icon-postcard"
                size="large"
                clearable
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input
                v-model="registerForm.password"
                type="password"
                placeholder="请输入密码"
                prefix-icon="el-icon-lock"
                size="large"
                show-password
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="confirmPassword">
              <el-input
                v-model="registerForm.confirmPassword"
                type="password"
                placeholder="请再次输入密码"
                prefix-icon="el-icon-lock"
                size="large"
                show-password
                @keyup.enter.native="handleRegister"
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="agree">
              <el-checkbox v-model="registerForm.agree">
                我已阅读并同意
                <router-link
                  to="/docs/agreement"
                  target="_blank"
                  class="agree-link"
                  @click.native.stop
                >《用户协议》</router-link>
                和
                <router-link
                  to="/docs/privacy"
                  target="_blank"
                  class="agree-link"
                  @click.native.stop
                >《隐私政策》</router-link>
              </el-checkbox>
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                size="large"
                class="register-btn"
                :loading="loading"
                @click="handleRegister"
              >
                <span v-if="!loading">立即注册</span>
                <span v-else>注册中...</span>
              </el-button>
            </el-form-item>
          </el-form>
          
          <div class="login-link">
            已有账号？
            <router-link to="/login" class="link">立即登录</router-link>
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
import registerApi from '@/api/register'

export default {
  name: 'Register',
  data() {
    const validateConfirmPassword = (rule, value, callback) => {
      if (value !== this.registerForm.password) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }
    const validateAgree = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请先阅读并同意协议'))
      } else {
        callback()
      }
    }
    const validateMobile = (rule, value, callback) => {
      if (value && !/^1[3-9]\d{9}$/.test(value)) {
        callback(new Error('请输入正确的手机号'))
      } else {
        callback()
      }
    }
    const validateEmail = (rule, value, callback) => {
      if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        callback(new Error('请输入正确的邮箱格式'))
      } else {
        callback()
      }
    }
    const validateCarNo = (rule, value, callback) => {
      if (value && !/^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/.test(value)) {
        callback(new Error('请输入正确的身份证号'))
      } else {
        callback()
      }
    }
    return {
      registerForm: {
        username: '',
        name: '',
        email: '',
        mobile: '',
        liveAddress: '',
        age: null,
        carNo: '',
        password: '',
        confirmPassword: '',
        agree: false
      },
      rules: {
        username: [
          { required: true, message: '请输入登录账号', trigger: 'blur' },
          { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
        ],
        name: [
          { required: true, message: '请输入姓名', trigger: 'blur' },
          { min: 2, max: 100, message: '姓名长度在 2 到 100 个字符', trigger: 'blur' }
        ],
        email: [
          { validator: validateEmail, trigger: 'blur' }
        ],
        mobile: [
          { validator: validateMobile, trigger: 'blur' }
        ],
        carNo: [
          { validator: validateCarNo, trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于 6 个字符', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请再次输入密码', trigger: 'blur' },
          { validator: validateConfirmPassword, trigger: 'blur' }
        ],
        agree: [
          { validator: validateAgree, trigger: 'change' }
        ]
      },
      loading: false
    }
  },
  methods: {
    handleRegister() {
      this.$refs.registerForm.validate((valid) => {
        if (valid) {
          this.loading = true
          const { confirmPassword, agree, ...registerData } = this.registerForm
          
          registerApi.register(registerData)
            .then(res => {
              if (res.data.code === 0) {
                this.$message.success('注册成功！')
                this.$router.push('/home')
              } else {
                this.$message.error(res.data.msg || '注册失败')
              }
            })
            .catch(err => {
              console.error('注册失败', err)
              if (err.response && err.response.data) {
                this.$message.error(err.response.data.msg || '注册失败')
              } else {
                this.$message.error('注册失败')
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
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 50%, #56ab2f 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.register-container {
  width: 100%;
  max-width: 1100px;
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  display: flex;
  min-height: 750px;
}

.register-left {
  flex: 1;
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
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
  opacity: 0.95;
  margin: 0 0 50px 0;
  line-height: 1.6;
}

.benefits {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.benefit-item {
  display: flex;
  align-items: center;
  gap: 16px;
}

.benefit-icon {
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: bold;
  flex-shrink: 0;
}

.benefit-text h4 {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 4px 0;
}

.benefit-text p {
  font-size: 14px;
  opacity: 0.9;
  margin: 0;
}

.decoration-shape {
  position: absolute;
  background: rgba(255, 255, 255, 0.1);
}

.shape-1 {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  top: -60px;
  right: -60px;
}

.shape-2 {
  width: 150px;
  height: 150px;
  border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%;
  bottom: 50px;
  left: -30px;
}

.shape-3 {
  width: 100px;
  height: 100px;
  border-radius: 63% 37% 54% 46% / 55% 48% 52% 45%;
  top: 40%;
  right: 10%;
}

.register-right {
  flex: 1.2;
  padding: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
}

.register-form-wrapper {
  width: 100%;
  max-width: 450px;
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
  margin: 0 0 35px 0;
}

.register-form >>> .el-input__inner {
  border-radius: 12px;
  height: 50px;
  border: 2px solid #e8e8e8;
  transition: all 0.3s ease;
  font-size: 15px;
}

.register-form >>> .el-input__inner:focus {
  border-color: #11998e;
  box-shadow: 0 0 0 3px rgba(17, 153, 142, 0.1);
}

.register-form >>> .el-input-number {
  width: 100%;
}

.register-form >>> .el-input-number .el-input__inner {
  text-align: left;
}

.agree-link {
  color: #11998e;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s ease;
}

.agree-link:hover {
  color: #38ef7d;
}

.register-btn {
  width: 100%;
  height: 50px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  border: none;
  box-shadow: 0 4px 15px rgba(17, 153, 142, 0.4);
  transition: all 0.3s ease;
}

.register-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(17, 153, 142, 0.5);
}

.login-link {
  text-align: center;
  color: #666;
  font-size: 14px;
  margin-top: 20px;
}

.link {
  color: #11998e;
  text-decoration: none;
  font-weight: 600;
  margin-left: 5px;
  transition: color 0.3s ease;
}

.link:hover {
  color: #38ef7d;
}
</style>
