<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="重置密码"
    width="500px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form :model="form" :rules="rules" ref="passwordForm" label-width="120px">
      <el-form-item label="用户ID">
        <el-input v-model="form.userId" disabled></el-input>
      </el-form-item>
      <el-form-item label="用户名">
        <el-input v-model="form.username" disabled></el-input>
      </el-form-item>
      <el-form-item label="姓名">
        <el-input v-model="form.name" disabled></el-input>
      </el-form-item>
      <el-form-item label="新密码" prop="password">
        <el-input
          v-model="form.password"
          type="password"
          placeholder="请输入新密码"
          show-password
        ></el-input>
      </el-form-item>
      <el-form-item label="确认密码" prop="confirmPassword">
        <el-input
          v-model="form.confirmPassword"
          type="password"
          placeholder="请再次输入新密码"
          show-password
        ></el-input>
      </el-form-item>
    </el-form>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="loading">确定重置</el-button>
    </div>
  </el-dialog>
</template>

<script>
import membersApi from '@/api/members'

export default {
  name: 'ResetPasswordDialog',
  data() {
    const validateConfirmPassword = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请再次输入密码'))
      } else if (value !== this.form.password) {
        callback(new Error('两次输入密码不一致'))
      } else {
        callback()
      }
    }

    return {
      dialogVisible: false,
      loading: false,
      form: {
        userId: null,
        username: '',
        name: '',
        password: '',
        confirmPassword: ''
      },
      rules: {
        password: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, validator: validateConfirmPassword, trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    async open(userId) {
      this.loading = true
      try {
        const res = await membersApi.getMemberById(userId)
        if (res.data.code === 0) {
          const userData = res.data.data
          this.form = {
            userId: userData.userId || userData.user_id,
            username: userData.username || '',
            name: userData.name || '',
            password: '',
            confirmPassword: ''
          }
          this.dialogVisible = true
        } else {
          this.$message.error(res.data.msg || '获取用户信息失败')
        }
      } catch (err) {
        console.error('获取用户信息失败', err)
        this.$message.error('网络错误，获取用户信息失败')
      } finally {
        this.loading = false
      }
    },

    handleSubmit() {
      this.$refs.passwordForm.validate(valid => {
        if (valid) {
          this.loading = true
          const data = {
            userId: this.form.userId,
            pwdNew: this.form.password
          }
          membersApi.adminResetPwd(data)
            .then(res => {
              if (res.data.code === 0) {
                this.$message.success('密码重置成功')
                this.$emit('success')
                this.handleClose()
              } else {
                this.$message.error(res.data.msg || '密码重置失败')
              }
            })
            .catch(err => {
              console.error('密码重置失败', err)
              this.$message.error('网络错误，密码重置失败')
            })
            .finally(() => {
              this.loading = false
            })
        }
      })
    },

    handleClose() {
      this.dialogVisible = false
      this.form = {
        userId: null,
        username: '',
        name: '',
        password: '',
        confirmPassword: ''
      }
      if (this.$refs.passwordForm) {
        this.$refs.passwordForm.resetFields()
      }
    }
  }
}
</script>

<style scoped>
.dialog-footer {
  text-align: center;
}
</style>
