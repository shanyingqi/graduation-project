<template>
  <div class="forgot-page">
    <div class="forgot-container">
      <div class="forgot-card">
        <h2 class="form-title">找回密码</h2>
        <p class="form-subtitle">验证账号与注册邮箱后设置新密码</p>

        <el-form :model="form" :rules="rules" ref="form" class="forgot-form" label-width="0">
          <el-form-item prop="username">
            <el-input v-model="form.username" placeholder="登录账号" prefix-icon="el-icon-user" size="large"
              clearable></el-input>
          </el-form-item>
          <el-form-item prop="email">
            <el-input v-model="form.email" placeholder="注册邮箱" prefix-icon="el-icon-message" size="large"
              clearable></el-input>
          </el-form-item>
          <el-form-item prop="mobile">
            <el-input v-model="form.mobile" placeholder="注册手机号" prefix-icon="el-icon-mobile-phone" size="large"
              clearable></el-input>
          </el-form-item>
          <el-form-item prop="pwdNew">
            <el-input v-model="form.pwdNew" type="password" placeholder="新密码（至少6位）" prefix-icon="el-icon-lock"
              size="large" show-password></el-input>
          </el-form-item>
          <el-form-item prop="confirmPassword">
            <el-input v-model="form.confirmPassword" type="password" placeholder="确认新密码" prefix-icon="el-icon-lock"
              size="large" show-password @keyup.enter.native="handleSubmit"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" size="large" class="submit-btn" :loading="loading" @click="handleSubmit">
              重置密码
            </el-button>
          </el-form-item>
        </el-form>

        <div class="footer-links">
          <router-link to="/login" class="link">返回登录</router-link>
          <router-link to="/register" class="link">去注册</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import passwordApi from '@/api/password'

export default {
  name: 'ForgotPassword',
  data() {
    const validateConfirm = (rule, value, callback) => {
      if (value !== this.form.pwdNew) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }
    return {
      loading: false,
      form: {
        username: '',
        email: '',
        mobile: '',
        pwdNew: '',
        confirmPassword: ''
      },
      rules: {
        username: [
          { required: true, message: '请输入登录账号', trigger: 'blur' },
          { min: 3, max: 20, message: '账号长度在 3 到 20 个字符', trigger: 'blur' }
        ],
        email: [
          { required: true, message: '请输入注册邮箱', trigger: 'blur' },
          { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
        ],
        pwdNew: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于 6 个字符', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请再次输入新密码', trigger: 'blur' },
          { validator: validateConfirm, trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    handleSubmit() {
      this.$refs.form.validate(valid => {
        if (!valid) return
        this.loading = true
        const payload = {
          username: this.form.username.trim(),
          email: this.form.email.trim(),
          pwdNew: this.form.pwdNew
        }
        if (this.form.mobile) {
          payload.mobile = this.form.mobile.trim()
        }
        passwordApi
          .forgotPwd(payload)
          .then(res => {
            if (res.data.code === 0) {
              this.$message.success('密码重置成功，请使用新密码登录')
              this.$router.push('/login')
            } else {
              this.$message.error(res.data.msg || '重置失败')
            }
          })
          .catch(err => {
            console.error('找回密码失败', err)
            const msg = err.response && err.response.data && err.response.data.msg
            this.$message.error(msg || '网络错误，请稍后重试')
          })
          .finally(() => {
            this.loading = false
          })
      })
    }
  }
}
</script>

<style scoped>
.forgot-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.forgot-container {
  width: 100%;
  max-width: 480px;
}

.forgot-card {
  background: #fff;
  border-radius: 24px;
  padding: 48px 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.form-title {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 8px 0;
  text-align: center;
}

.form-subtitle {
  font-size: 14px;
  color: #888;
  margin: 0 0 32px 0;
  text-align: center;
}

.forgot-form>>>.el-input__inner {
  border-radius: 12px;
  height: 48px;
  border: 2px solid #e8e8e8;
}

.submit-btn {
  width: 100%;
  height: 48px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.footer-links {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 8px;
}

.link {
  color: #667eea;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
}

.link:hover {
  color: #764ba2;
}
</style>
