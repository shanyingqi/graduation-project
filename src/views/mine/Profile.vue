<template>
  <div class="profile">
    <h2 class="page-title">个人信息</h2>
    <el-card class="form-card" shadow="never">
      <el-form :model="form" :rules="rules" ref="form" label-width="120px">
        <el-form-item label="头像" prop="imgUrl">
          <div class="image-upload-container" @click="triggerImageUpload">
            <div v-if="form.imgUrl" class="image-preview">
              <img :src="getImageUrl(form.imgUrl)" class="user-image">
              <div class="image-overlay">
                <i class="el-icon-camera"></i>
                <span>点击更换头像</span>
              </div>
              <el-button type="danger" size="small" icon="el-icon-delete" class="delete-btn" @click.stop="handleDeleteImage">删除</el-button>
            </div>
            <div v-else class="image-placeholder">
              <i class="el-icon-plus image-uploader-icon"></i>
              <span>点击上传头像</span>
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

        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" disabled></el-input>
        </el-form-item>

        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名"></el-input>
        </el-form-item>

        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱"></el-input>
        </el-form-item>

        <el-form-item label="手机号" prop="mobile">
          <el-input v-model="form.mobile" placeholder="请输入手机号"></el-input>
        </el-form-item>

        <el-form-item label="现居住地" prop="liveAddress">
          <el-input v-model="form.liveAddress" placeholder="请输入现居住地"></el-input>
        </el-form-item>

        <el-form-item label="年龄" prop="age">
          <el-input-number v-model="form.age" :min="1" :max="120" placeholder="请输入年龄"></el-input-number>
        </el-form-item>

        <el-form-item label="身份证号" prop="carNo">
          <el-input v-model="form.carNo" placeholder="请输入身份证号"></el-input>
        </el-form-item>

        <el-form-item label="用户简介" prop="content">
          <WangEditor
            v-model="form.content"
            placeholder="请输入用户简介，支持图片和表格..."
            @image-upload="onEditorImageUpload"
          ></WangEditor>
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注"></el-input>
        </el-form-item>

        <el-form-item class="form-buttons">
          <el-button type="primary" size="large" :loading="submitting" @click="submitForm">
            <i class="el-icon-check"></i> 保存修改
          </el-button>
          <el-button size="large" @click="resetForm">
            <i class="el-icon-refresh"></i> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import membersApi from '@/api/members'
import productsApi from '@/api/products'
import auth from '@/utils/auth'
import WangEditor from '@/components/WangEditor.vue'

export default {
  name: 'Profile',
  components: {
    WangEditor
  },
  data() {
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
    return {
      submitting: false,
      form: {
        userId: null,
        username: '',
        name: '',
        email: '',
        mobile: '',
        liveAddress: '',
        age: null,
        remark: '',
        carNo: '',
        imgUrl: '',
        content: ''
      },
      rules: {
        name: [
          { required: true, message: '请输入姓名', trigger: 'blur' },
          { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
        ],
        email: [
          { validator: validateEmail, trigger: 'blur' }
        ],
        mobile: [
          { validator: validateMobile, trigger: 'blur' }
        ],
        carNo: [
          { pattern: /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/, message: '请输入正确的身份证号', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    if (!auth.isAuthenticated()) {
      this.$message.warning('请先登录')
      this.$router.push('/login')
      return
    }
    this.loadUserProfile()
  },
  methods: {
    async loadUserProfile() {
      const userDO = auth.getUser()
      if (!userDO || !userDO.userId) {
        this.$message.error('获取用户信息失败')
        return
      }

      try {
        const res = await membersApi.getMemberById(userDO.userId)
        if (res.data.code === 0) {
          this.form = {
            userId: res.data.data.userId || res.data.data.user_id,
            username: res.data.data.username || '',
            name: res.data.data.name || '',
            email: res.data.data.email || '',
            mobile: res.data.data.mobile || '',
            liveAddress: res.data.data.liveAddress || res.data.data.live_address || '',
            age: res.data.data.age || null,
            remark: res.data.data.remark || '',
            carNo: res.data.data.carNo || res.data.data.car_no || '',
            imgUrl: res.data.data.imgUrl || res.data.data.img_url || '',
            content: res.data.data.content || ''
          }
        } else {
          this.$message.error(res.data.msg || '加载用户信息失败')
        }
      } catch (err) {
        console.error('加载用户信息失败', err)
        this.$message.error('网络错误，加载用户信息失败')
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
        const res = await productsApi.uploadImage(file)
        if (res.data.code === 0) {
          this.form.imgUrl = res.data.fileName
          this.$message.success('头像上传成功')
        } else {
          this.$message.error(res.data.msg || '头像上传失败')
        }
      } catch (err) {
        console.error('头像上传失败', err)
        this.$message.error('网络错误，上传失败')
      }

      event.target.value = ''
    },

    handleDeleteImage() {
      this.$confirm('确定要删除头像吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.form.imgUrl = ''
        this.$message.success('头像已删除')
      }).catch(() => {})
    },

    onEditorImageUpload(file) {
      console.log('富文本编辑器图片上传:', file)
      return productsApi.uploadImage(file)
    },

    submitForm() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.submitting = true
          const submitData = { ...this.form }
          
          membersApi.updateMember(submitData)
            .then(res => {
              if (res.data.code === 0) {
                this.$message.success('个人信息保存成功')
                const updatedUser = auth.getUser()
                if (updatedUser) {
                  updatedUser.name = this.form.name
                  updatedUser.imgUrl = this.form.imgUrl
                  auth.setUser(updatedUser)
                }
              } else {
                this.$message.error(res.data.msg || '保存失败')
              }
            })
            .catch(err => {
              console.error('保存失败', err)
              this.$message.error('网络错误，保存失败')
            })
            .finally(() => {
              this.submitting = false
            })
        }
      })
    },

    resetForm() {
      this.loadUserProfile()
    }
  }
}
</script>

<style scoped>
.profile {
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
  max-width: 900px;
}

.image-upload-container {
  width: 150px;
  height: 150px;
  cursor: pointer;
  position: relative;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  overflow: hidden;
  transition: all 0.3s ease;
}

.image-upload-container:hover {
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
  transform: scale(1.05);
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
  font-size: 28px;
  margin-bottom: 5px;
}

.image-overlay span {
  font-size: 12px;
}

.delete-btn {
  position: absolute;
  bottom: 8px;
  right: 8px;
  z-index: 2;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  padding: 0;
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
  font-size: 36px;
  margin-bottom: 8px;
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
