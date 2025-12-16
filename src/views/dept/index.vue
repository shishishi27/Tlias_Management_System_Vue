<script setup>
import { getDeptListApi,addDeptApi, getDeptByIdApi,updateDeptApi,deleteDeptByIdApi } from '@/api/dept.js';
import { ElMessage,ElMessageBox} from 'element-plus';
import { ref,onMounted} from 'vue';

onMounted(()=>{
    search();
})

const deptList = ref([]);

const search=async()=>{ 
    const result = await getDeptListApi();
    if (result.code){
        deptList.value = result.data;
    }
}

const dialogFormVisible = ref(false);
const formTitle = ref('');
const dept = ref({
    name:''
});

const adddept=()=>{
    dialogFormVisible.value = true;
    formTitle.value = '添加部门';
    dept.value = {name:''};
    // 重置表单数据
    if (deptFormRef.value) {
        deptFormRef.value.resetFields();
    }
}
const save=async()=>{ 
    if (!deptFormRef.value) return;
    deptFormRef.value.validate(async(valid) => {
        if (valid) { // 表单校验成功
            let result;
            if (dept.value.id){ // 修改部门
                result = await updateDeptApi(dept.value);
            } else{ // 添加部门
                result = await addDeptApi(dept.value);
            }
            if (result.code){
                ElMessage.success('更新成功');
                dialogFormVisible.value = false;
                search();
            } else{
                ElMessage.error('更新失败');
            }
        } else {
            ElMessage.error('表单验证失败');
        }
    });
}

// 表单校验规则
const rules = ref({
  name: [
    { required: true, message: '必填', trigger: 'blur' },
    { min: 2, max: 10, message: '长度必须在2-10位', trigger: 'blur' },
  ]
})
const deptFormRef = ref();

// 编辑部门
const edit=async(id)=>{ 
    formTitle.value = '修改部门';
    if (deptFormRef.value) {
        deptFormRef.value.resetFields();
    }
    const result = await getDeptByIdApi(id);
    if (result.code){
        dialogFormVisible.value = true;
        dept.value = result.data;
    }
}

const delById =async (id) => {
  ElMessageBox.confirm(
    '确定删除该部门吗？',
    'Warning',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(async() => {
        const result = await deleteDeptByIdApi(id);
        if (result.code){
            ElMessage.success('删除完成')
            search();
        } else{
            ElMessage.error('删除失败')
        }
      
    })
    .catch(() => {
        ElMessage.info('删除取消')
    })
}

</script>

<template>
    <h1>部门管理</h1>
    <div class="container">
        <el-button @click="adddept" type="primary">+添加部门</el-button>
    </div>

    <div class="container">
        <el-table :data="deptList" border stripe style="width: 100%">
            <el-table-column label="序号" type="index" width="200" align="center"></el-table-column>
            <el-table-column label="部门名称" prop="name" width="200" align="center"></el-table-column>
            <el-table-column label="最后操作时间" prop="updateTime" width="300" align="center"></el-table-column>
            <el-table-column label="操作" align="center">
                <template #default="scope">
                    <el-button type="primary" size="small" @click="edit(scope.row.id)">编辑</el-button>
                    <el-button type="danger" size="small" @click="delById(scope.row.id)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
    </div>
    
    <!-- 对话框 -->
    <el-dialog v-model="dialogFormVisible" :title="formTitle" width="500">
        <!-- {{ dept }} -->
        <el-form :model="dept" :rules="rules" ref="deptFormRef">
        <el-form-item label="部门名称" label-width=80px prop="name">
            <el-input v-model="dept.name" />
        </el-form-item>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button @click="dialogFormVisible = false">取消</el-button>
                <el-button type="primary" @click="save">确定</el-button>
            </div>
        </template>
    </el-dialog>

</template>

<style scoped>
.container{
    margin: 20px 0px;
}
</style>