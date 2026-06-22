<template>
  <div class="wang-editor-wrapper">
    <div class="editor-header">
      <span class="editor-title">
        <i class="el-icon-document"></i>
        商品详情编辑
      </span>
      <div class="editor-stats">
        <span class="word-count">
          <i class="el-icon-edit-outline"></i>
          {{ wordCount }} 字
        </span>
      </div>
    </div>
    <div class="editor-container">
      <Toolbar
        style="border-bottom: 1px solid #ccc"
        :editor="editor"
        :defaultConfig="toolbarConfig"
        :mode="mode"
      />
      <Editor
        style="height: 400px; overflow-y: hidden;"
        v-model="valueHtml"
        :defaultConfig="editorConfig"
        :mode="mode"
        @onCreated="onCreated"
        @onChange="onChange"
      />
    </div>
  </div>
</template>

<script>
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import '@wangeditor/editor/dist/css/style.css'
import productApi from '@/api/products'

export default {
  name: 'WangEditor',
  components: {
    Editor,
    Toolbar
  },
  props: {
    value: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: '请输入内容...'
    }
  },
  data() {
    return {
      editor: null,
      valueHtml: this.value,
      mode: 'default',
      uploading: false,
      toolbarConfig: {
        excludeKeys: [
          'group-video',
          'fullScreen'
        ]
      },
      editorConfig: {
        placeholder: this.placeholder,
        MENU_CONF: {
          uploadImage: {
            customUpload: this.customUpload,
            maxFileSize: 5 * 1024 * 1024,
            maxNumberOfFiles: 10
          }
        }
      }
    }
  },
  computed: {
    wordCount() {
      if (!this.editor) return 0
      const text = this.editor.getText()
      return text ? text.length : 0
    }
  },
  watch: {
    value(newVal) {
      if (this.valueHtml !== newVal) {
        this.valueHtml = newVal
      }
    },
    valueHtml(newVal) {
      this.$emit('input', newVal)
    }
  },
  methods: {
    onCreated(editor) {
      this.editor = Object.seal(editor)
    },
    onChange(editor) {
      this.$emit('change', editor.getHtml())
    },
    async customUpload(file, insertFn) {
      if (!file.type.startsWith('image/')) {
        this.$message.error('只能上传图片文件')
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        this.$message.error('图片大小不能超过 5MB')
        return
      }

      try {
        const res = await productApi.uploadImage(file)
        if (res.data.code === 0) {
          const url = `${import.meta.env.VITE_ASSET_BASE_URL || ''}${res.data.fileName}`
          const alt = file.name
          insertFn(url, alt, url)
          this.$message.success('图片上传成功')
        } else {
          this.$message.error(res.data.msg || '图片上传失败')
        }
      } catch (err) {
        console.error('图片上传失败', err)
        this.$message.error('网络错误，上传失败')
      }
    },
    getHTML() {
      return this.editor ? this.editor.getHtml() : ''
    },
    getText() {
      return this.editor ? this.editor.getText() : ''
    },
    setHTML(html) {
      if (this.editor) {
        this.editor.setHtml(html)
      }
    },
    clear() {
      if (this.editor) {
        this.editor.clear()
      }
    }
  },
  beforeDestroy() {
    if (this.editor == null) return
    this.editor.destroy()
    this.editor = null
  }
}
</script>

<style scoped>
.wang-editor-wrapper {
  border: 2px solid #e5e7eb;
  border-radius: 16px;
  overflow: hidden;
  background: white;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.wang-editor-wrapper:hover {
  border-color: #667eea;
  box-shadow: 0 8px 30px rgba(102, 126, 234, 0.15);
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.editor-title {
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.editor-stats {
  display: flex;
  gap: 16px;
}

.word-count {
  font-size: 14px;
  background: rgba(255, 255, 255, 0.2);
  padding: 6px 14px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.editor-container {
  background: white;
}

.wang-editor-wrapper :deep(.w-e-bar) {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
}

.wang-editor-wrapper :deep(.w-e-bar-item button:hover) {
  background: #e0e7ff;
  color: #4f46e5;
}

.wang-editor-wrapper :deep(.w-e-bar-divider) {
  background: #d1d5db;
}

.wang-editor-wrapper :deep(.w-e-text-container) {
  border: none;
}

.wang-editor-wrapper :deep(.w-e-text) {
  font-size: 15px;
  line-height: 1.8;
  padding: 20px;
}

.wang-editor-wrapper :deep(.w-e-text img) {
  max-width: 100%;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin: 16px 0;
}

.wang-editor-wrapper :deep(.w-e-text table) {
  border-collapse: collapse;
  width: 100%;
  margin: 20px 0;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.wang-editor-wrapper :deep(.w-e-text table th),
.wang-editor-wrapper :deep(.w-e-text table td) {
  border: 1px solid #e2e8f0;
  padding: 14px 18px;
  text-align: left;
}

.wang-editor-wrapper :deep(.w-e-text table th) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: 600;
}

.wang-editor-wrapper :deep(.w-e-text table tr:nth-child(even)) {
  background: #f8fafc;
}

.wang-editor-wrapper :deep(.w-e-text table tr:hover) {
  background: #f1f5f9;
}
</style>
