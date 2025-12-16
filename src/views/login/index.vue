<script setup>
import { loginApi } from '@/api/login'
import { ref } from 'vue'
import { ElMessage} from 'element-plus'
import { useRouter } from 'vue-router'

const loginForm = ref({
    username: '',
    password: ''
})
const router = useRouter();
// 登录
const login = async () => { 
    const result = await loginApi(loginForm.value);
    if(result.code) {
        // 登录成功
        ElMessage.success('登录成功');
        // 保存令牌信息
        localStorage.setItem('loginUser',JSON.stringify(result.data)); 
        // 跳转
        router.push('/index');
    } else {
        // 登录失败
        ElMessage.error('用户名或密码错误');
    }

}

// 重置
const reset = () => { 
    loginForm.value = {username: '',password: ''};
}
</script>

<template>
    <div class="login-container">
        <div class="login-form">
            <el-form>
                <p class="title">Tlias教学管理系统</p>
                <el-form-item label="用户名" label-width=80px prop="username">
                    <el-input v-model="loginForm.username" placeholder="请输入用户名，2-10个字符"/>
                </el-form-item>
                <el-form-item label="密码" label-width=80px prop="password">
                    <el-input v-model="loginForm.password" type="password" placeholder="请输入密码，2-10个字符"/>
                </el-form-item>

                <el-form-item >
                    <el-button class="button" type="primary" @click="login">登录</el-button>
                    <el-button class="button" type="info" @click="reset">重置</el-button>
                </el-form-item>
            </el-form>
        </div>
    </div>
    
</template>

<style scoped>
.title {
    text-align: center;
    font-size: 20px;
    margin-bottom: 20px;
    color: #333;
}
.login-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    width: 100%;
}
.login-form {
        width: 100%;
        max-width: 400px;
        padding: 40px 30px;
        border-radius: 12px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
.button {
    text-align: center;
    width: 30%;
    margin: 0 auto;
    margin-top: 20px;
}
</style>