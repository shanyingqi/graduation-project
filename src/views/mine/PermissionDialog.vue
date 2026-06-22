<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="权限管理"
    width="600px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form :model="form" :rules="rules" ref="permissionForm" label-width="120px">
      <el-form-item label="用户ID">
        <el-input v-model="form.userId" disabled></el-input>
      </el-form-item>
      <el-form-item label="用户名">
        <el-input v-model="form.username" disabled></el-input>
      </el-form-item>
      <el-form-item label="姓名">
        <el-input v-model="form.name" disabled></el-input>
      </el-form-item>
      <el-form-item label="账户状态" prop="status">
        <el-radio-group v-model="form.status">
          <el-radio :label="1">正常</el-radio>
          <el-radio :label="0">禁用</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="loading">确定修改</el-button>
    </div>
  </el-dialog>
</template>

<script>
import membersApi from '@/api/members'

export default {
  name: 'PermissionDialog',
  data() {
    return {
      dialogVisible: false,
      loading: false,
      form: {
        userId: null,
        username: '',
        name: '',
        status: 1
      },
      rules: {
        status: [
          { required: true, message: '请选择账户状态', trigger: 'change' }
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
            status: userData.status !== undefined ? userData.status : 1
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
      this.$refs.permissionForm.validate(valid => {
        if (valid) {
          this.loading = true
          const data = {
            userId: this.form.userId,
            status: this.form.status
          }
          membersApi.updateMember(data)
            .then(res => {
              if (res.data.code === 0) {
                this.$message.success('权限更新成功')
                this.$emit('success')
                this.handleClose()
              } else {
                this.$message.error(res.data.msg || '权限更新失败')
              }
            })
            .catch(err => {
              console.error('权限更新失败', err)
              this.$message.error('网络错误，权限更新失败')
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
        state: 1
      }
      if (this.$refs.permissionForm) {
        this.$refs.permissionForm.resetFields()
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
