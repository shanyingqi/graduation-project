<template>
  <div class="news-edit">
    <h2 class="page-title">{{ isEdit ? '编辑新闻' : '新增新闻' }}</h2>
    <el-card class="form-card" shadow="never">
      <el-form :model="form" :rules="rules" ref="form" label-width="120px">
        <el-form-item label="新闻图片" prop="imgUrl" required>
          <div class="image-upload-container" @click="triggerImageUpload">
            <div v-if="form.imgUrl" class="image-preview">
              <img :src="getImageUrl(form.imgUrl)" class="news-image">
              <div class="image-overlay">
                <i class="el-icon-camera"></i>
                <span>点击更换图片</span>
              </div>
              <el-button type="danger" size="small" icon="el-icon-delete" class="delete-btn" @click.stop="handleDeleteImage">删除</el-button>
            </div>
            <div v-else class="image-placeholder">
              <i class="el-icon-plus image-uploader-icon"></i>
              <span>点击上传图片</span>
            </div>
            <input
              type="file"
              ref="imageInput"
              accept="image/*"
              style="display: none"
              @change="handleImageChange"
            >
          </div>
        </el-form-item>

        <el-form-item label="新闻名称" prop="name" required>
          <el-input v-model="form.name" placeholder="请输入新闻名称" maxlength="100" show-word-limit></el-input>
        </el-form-item>

        <el-form-item label="新闻备注" prop="remark" required>
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入新闻备注" maxlength="200" show-word-limit></el-input>
        </el-form-item>

        <el-form-item label="新闻内容" prop="content" required>
          <WangEditor
            v-model="form.content"
            placeholder="请输入新闻详细内容，支持图片和表格..."
            @image-upload="onEditorImageUpload"
          ></WangEditor>
        </el-form-item>

        <el-form-item label="新闻状态" prop="state">
          <el-radio-group v-model="form.state">
            <el-radio :label="1">上线</el-radio>
            <el-radio :label="0">下线</el-radio>
          </el-radio-group>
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
import WangEditor from '@/components/WangEditor.vue'
import newsApi from '@/api/news'
import auth from '@/utils/auth'

export default {
  name: 'NewsEdit',
  components: {
    WangEditor
  },
  data() {
    return {
      isEdit: false,
      submitting: false,
      form: {
        id: null,
        imgUrl: '',
        name: '',
        remark: '',
        content: '',
        state: 1
      },
      rules: {
        imgUrl: [{ required: true, message: '请上传新闻图片', trigger: 'change' }],
        name: [
          { required: true, message: '请输入新闻名称', trigger: 'blur' },
          { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
        ],
        remark: [
          { required: true, message: '请输入新闻备注', trigger: 'blur' },
          { max: 200, message: '长度不能超过 200 个字符', trigger: 'blur' }
        ],
        content: [
          { required: true, message: '请输入新闻内容', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    const id = this.$route.params.id
    if (id) {
      this.isEdit = true
      this.loadNewsDetail(id)
    }
  },
  methods: {
    async loadNewsDetail(id) {
      try {
        const res = await newsApi.getNewsById(id)
        if (res.data.code === 0) {
          this.form = { ...this.form, ...res.data.data }
        } else {
          this.$message.error(res.data.msg || '加载新闻详情失败')
        }
      } catch (err) {
        console.error('加载新闻详情失败', err)
        this.$message.error('网络错误，加载失败')
      }
    },

    getImageUrl(url) {
      if (!url) return ''
      if (url.startsWith('http')) return url
      return `${import.meta.env.VITE_ASSET_BASE_URL || ''}${url}`
    },

    triggerImageUpload() {
      this.$refs.imageInput.click()
    },

    async handleImageChange(event) {
      const file = event.target.files[0]
      if (!file) return

      if (!file.type.startsWith('image/')) {
        this.$message.error('请上传图片文件')
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        this.$message.error('图片大小不能超过 5MB')
        return
      }

      try {
        const res = await newsApi.uploadImage(file)
        if (res.data.code === 0) {
          this.form.imgUrl = res.data.fileName
          this.$message.success('图片上传成功')
        } else {
          this.$message.error(res.data.msg || '图片上传失败')
        }
      } catch (err) {
        console.error('图片上传失败', err)
        this.$message.error('网络错误，上传失败')
      }

      event.target.value = ''
    },

    handleDeleteImage() {
      this.$confirm('确定要删除新闻图片吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.form.imgUrl = ''
        this.$message.success('图片已删除')
      }).catch(() => {})
    },

    onEditorImageUpload(file) {
      console.log('富文本编辑器图片上传:', file)
      this.$message.info('请在富文本编辑器中上传图片')
    },

    submitForm() {
      if (!this.form.content || this.form.content === '<p><br></p>') {
        this.$message.error('请输入新闻内容')
        return
      }

      this.$refs.form.validate((valid) => {
        if (valid) {
          this.submitting = true
          const submitData = { ...this.form }
          const user = auth.getUser() || {}
          submitData.userId = user.userId || user.id || this.form.userId
          
          const apiCall = this.isEdit ? newsApi.updateNews(submitData) : newsApi.saveNews(submitData)
          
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
.news-edit {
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

.image-upload-container {
  width: 220px;
  height: 220px;
  cursor: pointer;
  position: relative;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.image-upload-container:hover {
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
  transform: translateY(-2px);
}

.image-preview {
  width: 100%;
  height: 100%;
  position: relative;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.9) 0%, rgba(118, 75, 162, 0.9) 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: all 0.3s ease;
}

.image-preview:hover .image-overlay {
  opacity: 1;
}

.image-overlay i {
  font-size: 36px;
  margin-bottom: 10px;
}

.delete-btn {
  position: absolute;
  bottom: 12px;
  right: 12px;
  z-index: 2;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  border: 2px dashed #667eea;
  background: linear-gradient(135deg, #f0f4ff 0%, #e8ecff 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #667eea;
  transition: all 0.3s ease;
}

.image-placeholder:hover {
  border-color: #764ba2;
  background: linear-gradient(135deg, #e8ecff 0%, #e0e6ff 100%);
}

.image-uploader-icon {
  font-size: 48px;
  margin-bottom: 10px;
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
