<template>
  <el-dialog
    title="举报 / 反馈"
    :visible.sync="innerVisible"
    width="520px"
    :close-on-click-modal="false"
    append-to-body
    @close="handleClose"
  >
    <el-form ref="form" :model="form" :rules="rules" label-width="88px">
      <el-form-item label="举报类型" prop="category">
        <el-select v-model="form.category" placeholder="请选择" style="width: 100%">
          <el-option label="虚假信息" value="fake"></el-option>
          <el-option label="价格欺诈" value="price"></el-option>
          <el-option label="骚扰辱骂" value="harass"></el-option>
          <el-option label="违禁内容" value="illegal"></el-option>
          <el-option label="其他" value="other"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="详细说明" prop="content">
        <el-input
          v-model="form.content"
          type="textarea"
          :rows="4"
          maxlength="500"
          show-word-limit
          placeholder="请描述问题，便于平台处理（5～500字）"
        ></el-input>
      </el-form-item>
      <el-form-item label="关联对象">
        <span class="target-hint">{{ targetLabel }}</span>
      </el-form-item>
    </el-form>
    <p class="form-tip">提交后平台将记录并处理您的反馈。</p>
    <span slot="footer">
      <el-button @click="innerVisible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="submit">提交</el-button>
    </span>
  </el-dialog>
</template>

<script>
import auth from '@/utils/auth'
import feedbackApi from '@/api/feedback'

export default {
  name: 'ReportDialog',
  props: {
    visible: { type: Boolean, default: false },
    targetType: { type: String, default: 'product' },
    targetId: { type: [String, Number], default: '' },
    targetName: { type: String, default: '' }
  },
  data() {
    return {
      innerVisible: false,
      submitting: false,
      form: {
        category: '',
        content: ''
      },
      rules: {
        category: [{ required: true, message: '请选择类型', trigger: 'change' }],
        content: [
          { required: true, message: '请填写说明', trigger: 'blur' },
          { min: 5, message: '至少 5 个字', trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    targetLabel() {
      const typeMap = {
        product: '商品',
        chat: '聊天',
        user: '用户'
      }
      const t = typeMap[this.targetType] || '对象'
      const name = this.targetName ? `「${this.targetName}」` : ''
      const id = this.targetId ? `（ID: ${this.targetId}）` : ''
      return `${t}${name}${id}`
    }
  },
  watch: {
    visible: {
      immediate: true,
      handler(v) {
        this.innerVisible = v
        if (v) this.resetForm()
      }
    },
    innerVisible(v) {
      this.$emit('update:visible', v)
    }
  },
  methods: {
    resetForm() {
      this.form = { category: '', content: '' }
      this.$nextTick(() => {
        if (this.$refs.form) this.$refs.form.clearValidate()
      })
    },
    handleClose() {
      this.$emit('update:visible', false)
    },
    submit() {
      if (!auth.isAuthenticated()) {
        this.$message.warning('请先登录')
        this.$router.push('/login')
        return
      }
      this.$refs.form.validate(valid => {
        if (!valid) return
        const user = auth.getUser()
        const targetId = Number(this.targetId)
        if (!targetId) {
          this.$message.error('关联对象无效')
          return
        }
        const payload = {
          targetType: this.targetType,
          targetId,
          targetName: this.targetName || '',
          category: this.form.category,
          content: this.form.content.trim(),
          createBy: user.userId
        }
        this.submitting = true
        feedbackApi
          .submitFeedback(payload)
          .then(res => {
            if (res.data && res.data.code === 0) {
              this.$message.success('举报已提交，感谢您的反馈')
              this.innerVisible = false
            } else {
              this.$message.error((res.data && res.data.msg) || '提交失败')
            }
          })
          .catch(err => {
            console.error('举报提交失败', err)
            const msg = err.response && err.response.data && err.response.data.msg
            this.$message.error(msg || '网络错误，提交失败')
          })
          .finally(() => {
            this.submitting = false
          })
      })
    }
  }
}
</script>

<style scoped>
.target-hint {
  color: #606266;
  font-size: 14px;
}

.form-tip {
  margin: 0 0 8px;
  font-size: 12px;
  color: #909399;
  line-height: 1.6;
}
</style>
