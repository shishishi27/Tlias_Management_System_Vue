<script setup>
import { updateEmpApi } from '@/api/emp.js';
import { EditPen, SwitchButton } from '@element-plus/icons-vue'
import { ElMessage,ElMessageBox} from 'element-plus'
import { onMounted, ref } from "vue"
import { useRouter } from 'vue-router'

const loginName = ref('');
const loginId = ref();
const router = useRouter();

onMounted(()=>{
  getLoginNameAndId()
})

const getLoginNameAndId=()=>{ 
    const loginUser = JSON.parse(localStorage.getItem('loginUser'));
    if (loginUser) {
      if (loginUser.name) { 
        loginName.value = loginUser.name;
      }
      if (loginUser.id) { 
        loginId.value = loginUser.id;
        console.log(loginId.value)
      }
    }
}


const logout=()=>{ 
  ElMessageBox.confirm(
    '确定退出登录吗？',
    '警告',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      ElMessage.success('退出成功')
      localStorage.removeItem('loginUser');
      router.push('/login');
    })
    .catch(() => {
      ElMessage.info('退出取消')
    })
}

const dialogFormVisible = ref(false);
const ruleForm = ref({
  pass: '',
  checkPass: '',
})
const ruleFormRef =ref();
const validatePass = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请输入密码'))
  } else {
    if (ruleForm.value.checkPass !== '') {
      if (!ruleFormRef.value) return
      ruleFormRef.value.validateField('checkPass')
    }
    callback()
  }
}
const validatePass2 = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== ruleForm.value.pass) {
    callback(new Error("两次输入的密码不一致!"))
  } else {
    callback()
  }
}
const rules = ref({
  pass: [{ validator: validatePass, trigger: 'blur' }],
  checkPass: [{ validator: validatePass2, trigger: 'blur' }],
})

const submitForm = (formEl) => {
  if (!formEl) return
  formEl.validate(async(valid) => {
    if (valid) {
      const result = await updateEmpApi({'id':loginId.value,'password':ruleForm.value.pass});
      if (result.code){
          ElMessage.success('更新成功');
          dialogFormVisible.value = false;
      } else{
          ElMessage.error('更新失败');
      }
    } else {
      ElMessage.error('更新失败');
    }
  })
}
const resetForm = (formEl) => {
  if (!formEl) return
  formEl.resetFields()
}
const editPwd=()=>{ 
  dialogFormVisible.value = true;
  ruleForm.value = {pass: '',checkPass: ''}
  if (ruleFormRef.value) {
    ruleFormRef.value.resetFields();
  }
}

</script>

<template>
  <div class="common-layout">
    <el-container>
      <el-header class="header">
        <span class="title">Tlias教学管理系统</span>
        <span class="right_tool">
          <a href="javascript:void(0)" @click="editPwd">
            <el-button ><EditPen/>修改密码</el-button>
          </a>
          
          <a href="javascript:void(0)" @click="logout">
            <el-button ><SwitchButton /> 退出登录 [{{ loginName}}]</el-button>
          </a>
        </span>
        
      </el-header>

      <el-container >
        <el-aside width="200px">
          <el-scrollbar>
            <el-menu :default-openeds="['1', '2']" router>
              <el-menu-item index="/index" >
                <el-icon><HomeFilled /></el-icon>首页
              </el-menu-item>
              <!-- <el-sub-menu index="/manage">
                <template #title>
                  <el-icon><HomeFilled /></el-icon>班级学员管理
                </template>
                <el-menu-item index="/class"><el-icon><HelpFilled /></el-icon>班级管理</el-menu-item>
                <el-menu-item index="/student"><el-icon><UserFilled /></el-icon>学员管理</el-menu-item>
              </el-sub-menu> -->
              <el-sub-menu index="/system">
                <template #title>
                  <el-icon><HomeFilled /></el-icon>系统信息管理
                </template>
                <el-menu-item index="/depts"><el-icon><HelpFilled /></el-icon>部门管理</el-menu-item>
                <el-menu-item index="/emps"><el-icon><UserFilled /></el-icon>员工管理</el-menu-item>
              </el-sub-menu>
              <el-sub-menu index="/report">
                <template #title>
                  <el-icon><Histogram /></el-icon>数据统计管理
                </template>
                <el-menu-item index="/empCount"><el-icon><Histogram /></el-icon>员工信息统计</el-menu-item>
              </el-sub-menu>
              
            </el-menu>
          </el-scrollbar>

        </el-aside>
        
        <el-main>
          <router-view></router-view>
        </el-main>
      </el-container>

    </el-container>
  </div>

  <el-dialog v-model="dialogFormVisible" title="密码修改" width="500">
    <!-- {{ ruleForm }} -->
    <el-form
    ref="ruleFormRef"
    style="max-width: 600px"
    :model="ruleForm"
    status-icon
    :rules="rules"
    label-width="auto"
    >
      <el-form-item label="新密码" prop="pass">
        <el-input v-model="ruleForm.pass" type="password" autocomplete="off" />
      </el-form-item>
      <el-form-item label="再次输入新密码" prop="checkPass">
        <el-input
          v-model="ruleForm.checkPass"
          type="password"
          autocomplete="off"
        />
      </el-form-item>
      <el-form-item>
        <el-button class="button" type="primary" @click="submitForm(ruleFormRef)"> 提交 </el-button>
        <el-button class="button" @click="resetForm(ruleFormRef)">重置</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>

<style scoped>
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fff;
  border-bottom: 1px solid #dcdfe6;
  padding: 0 20px;
}

.title { 
  font-size: 40px;
  font-weight: 900;
}

.right_tool {
  display: flex;
  gap: 10px;
}

.common-layout {
  height: 100vh;
}

.el-container {
  height: 100%;
}
.button {
    text-align: center;
    width: 20%;
    margin: 0 auto;
    margin-top: 20px;
}
</style>

