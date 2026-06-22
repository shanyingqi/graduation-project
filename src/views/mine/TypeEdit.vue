<template>
  <div class="type-edit">
    <h2 class="page-title">{{ isEdit ? '编辑类型编辑' : '新增类型编辑' }}</h2>
    <el-card class="form-card" shadow="never">
      <el-form :model="form" :rules="rules" ref="form" label-width="120px">
        <el-form-item label="类型名称" prop="name" required>
          <el-input v-model="form.name" placeholder="请输入类型名称" maxlength="50" show-word-limit></el-input>
        </el-form-item>

        <el-form-item label="类型备注" prop="remark" required>
          <el-input v-model="form.remark" type="textarea" :rows="4" placeholder="请输入类型备注" maxlength="200" show-word-limit></el-input>
        </el-form-item>

        <el-form-item class="form-buttons">
          <el-button type="primary" size="large" :loading="submitting" @click="submitForm">
            <i class="el-icon-check"></i> {{ isEdit ? '保存修改' : '提交新增' }}
          </el-button>
          <el-button size="large" @click="$router.back()">
            <i class="el-icon-close"></i> 取消返回
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import typeApi from '@/api/types'
import auth from "@/utils/auth";

export default {
  name: 'TypeEdit',
  data() {
    return {
      isEdit: false,
      submitting: false,
      form: {
        id: null,
        name: '',
        remark: ''
      },
      rules: {
        name: [
          { required: true, message: '请输入类型名称', trigger: 'blur' },
          { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
        ],
        remark: [
          { required: true, message: '请输入类型备注', trigger: 'blur' },
          { max: 200, message: '长度不能超过 200 个字符', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    const id = this.$route.params.id
    if (id) {
      this.isEdit = true
      this.loadTypeDetail(id)
    }
  },
  methods: {
    async loadTypeDetail(id) {
      try {
        const res = await typeApi.getTypeById(id)
        if (res.data.code === 0) {
          this.form = { ...this.form, ...res.data.data }
        } else {
          this.$message.error(res.data.msg || '加载类型详情失败')
        }
      } catch (err) {
        console.error('加载类型详情失败', err)
        this.$message.error('网络错误，加载失败')
      }
    },

    submitForm() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.submitting = true
          const userDO = auth.getUser()
          const userId = userDO ? userDO.userId : 0
          this.form.createBy= userId
          this.form.flag= 1
          const submitData = { ...this.form }
          
          const apiCall = this.isEdit ? typeApi.updateType(submitData) : typeApi.saveType(submitData)
          
          apiCall.then(res => {
            if (res.data.code === 0) {
              this.$message.success(this.isEdit ? '修改成功' : '新增成功')
              setTimeout(() => {
                this.$router.back()
              }, 1500)
            } else {
              this.$message.error(res.data.msg || '保存失败')
            }
          }).catch(err => {
            console.error('保存失败', err)
            this.$message.error('网络错误，保存失败')
          }).finally(() => {
            this.submitting = false
          })
        } else {
          return false
        }
      })
    }
  }
}
</script>

<style scoped>
.type-edit {
  padding: 24px;
}

.page-title {
  margin: 0 0 24px 0;
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  position: relative;
  padding-left: 16px;
}

.page-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 28px;
  background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
  border-radius: 2px;
}

.form-card {
  border: none;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.form-buttons {
  margin-top: 32px;
  text-align: center;
}

.form-buttons .el-button {
  min-width: 160px;
  height: 48px;
  font-size: 16px;
  border-radius: 24px;
  font-weight: 500;
  transition: all 0.3s ease;
  margin: 0 12px;
}

.form-buttons .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.form-buttons .el-button--primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}
</style>
