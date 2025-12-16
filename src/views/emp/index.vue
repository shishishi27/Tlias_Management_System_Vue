<script setup>
import { getEmpListApi,addEmpApi, getEmpByIdApi,updateEmpApi,deleteEmpByIdApi } from '@/api/emp.js';
import { getDeptListApi } from '@/api/dept.js';
import { ref,onMounted,watch } from "vue";
import { ElMessage,ElMessageBox} from 'element-plus';
const token=ref('');
const genders = ref([
    {label:'男',value:1},
    {label:'女',value:2}
])
const jobs = ref([
    {label:'班主任',value:1},
    {label:'讲师',value:2},
    {label:'学工主管',value:3},
    {label:'教研主任',value:4},
    {label:'咨询师',value:5},
    {label:'其他',value:6}
])
const depts=ref([])

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref()
const background = ref(true)

const handleSizeChange = () => {
  search();
}
const handleCurrentChange = () => {
  search();
}

onMounted(()=>{
    search();
    getDeptList();//查询部门列表
    getToken();
})

const getToken=()=>{ 
    const loginUser = JSON.parse(localStorage.getItem('loginUser'));
    if (loginUser && loginUser.token) {
        token.value = loginUser.token;
    }
}

const getDeptList = async () => {
    const result = await getDeptListApi();
    if (result.code){
        depts.value = result.data;
    }else{ 
        ElMessage.error('查询失败');
    }
}

const empList = ref([]);

const searchEmp = ref({
  user: '',
  gender: '',
  date: [],
  begin: '',
  end: ''
})
// 侦听searchEmp对象date属性
watch(() => searchEmp.value.date, (newValue,oldValue)=> { 
    if (newValue.length ==2) { 
        searchEmp.value.begin = newValue[0];
        searchEmp.value.end = newValue[1];
    } else {
        searchEmp.value.begin = '';
        searchEmp.value.end = '';
    }
})

const search = async () => {
    const result = await getEmpListApi(currentPage.value,
                                pageSize.value,
                                searchEmp.value.user,
                                searchEmp.value.gender,
                                searchEmp.value.begin,
                                searchEmp.value.end);
    if (result.code){
        total.value = result.data.total;
        empList.value = result.data.rows;
    }else{ 
        ElMessage.error('查询失败');
    }
}

const clear = () => {
  searchEmp.value.user = '';
  searchEmp.value.gender = '';
  searchEmp.value.date = [];
  search();
}

const dialogFormVisible = ref(false);
const formTitle = ref('');
const emp = ref({
    username: '',
    name:'',
    gender: '',
    phone: '',
    job:'',
    salary: '',
    entryDate: '',
    deptId: '',
    image: '',
    exprList: []
});

const empFormRef = ref();

const addEmp=()=>{
    dialogFormVisible.value = true;
    formTitle.value = '新增员工';
    emp.value = {username: '',
                name:'',
                gender: '',
                phone: '',
                job:'',
                salary: '',
                entryDate: '',
                deptId: '',
                image: '',
                exprList: []
            };
    // 重置表单数据
    if (empFormRef.value) {
        empFormRef.value.resetFields();
    }
}

// 保存员工
const save=async()=>{ 
    if (!empFormRef.value) return;
    empFormRef.value.validate(async(valid) => {
        if (valid) { // valid为true表示表单校验成功
            let result;
            if (emp.value.id){ // 修改部门
                result = await updateEmpApi(emp.value);
            } else{ // 添加部门
                result = await addEmpApi(emp.value);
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
  ],
  username: [
    { required: true, message: '必填', trigger: 'blur' },
    { min: 2, max: 20, message: '长度必须在2-20位', trigger: 'blur' },
  ],
  phone: [
    { required: true, message: '必填', trigger: 'blur' },
    { pattern:/^1[3-9]\d{9}$/, trigger: 'blur' },
  ],
  gender: [
    { required: true, message: '必填', trigger: 'change' },
  ]
})

// 编辑部门
const edit=async(id)=>{ 
    if (empFormRef.value) {
        empFormRef.value.resetFields();
    }
    const result = await getEmpByIdApi(id);
    if (result.code){
        formTitle.value = '编辑员工';
        dialogFormVisible.value = true;
        emp.value = result.data;

        // 处理exprList
        let exprList = emp.value.exprList;
        if (exprList && exprList.length > 0){
            exprList.forEach(expr => { 
                expr.date = [expr.begin,expr.end];
            });
        }
    }else{
        ElMessage.error('查询失败');
    }

}

const delById =async (id) => {
  ElMessageBox.confirm(
    '确定删除该员工吗？',
    'Warning',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(async() => {
        const result = await deleteEmpByIdApi(id);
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

const handleAvatarSuccess = (response) => {
    emp.value.image = response.data;
}

const beforeAvatarUpload = (rawFile) => {
  if (rawFile.type !== 'image/jpeg' && rawFile.type !== 'image/png') {
    ElMessage.error('只支持jpg或png格式的图片')
    return false
  } else if (rawFile.size / 1024 / 1024 > 10) {
    ElMessage.error('只能上传10MB以内的图片!')
    return false
  }
  return true
}

const addExpr=()=>{ 
    emp.value.exprList.push({company:'',job:'',begin:'',end:'',date:[]});
}
watch(() => emp.value.exprList, (newValue,oldValue)=> { 
    if (emp.value.exprList && emp.value.exprList.length > 0){
        emp.value.exprList.forEach((expr) => { 
            expr.begin = expr.date[0];
            expr.end = expr.date[1];
        })
    }
},{deep:true})
const delExpr=(index)=>{ 
    emp.value.exprList.splice(index,1);
}


const selectedIds = ref([]);
// 复选框勾选时触发 val为当前选中的记录（数组）
const handleSelectionChange = (val) => {
  selectedIds.value=val.map(item =>  item.id);
}

// 批量删除
const delByIds=async () => {
    if (selectedIds.value && selectedIds.value.length === 0){
        ElMessage.info('请选择要删除的记录');
        return;
    }

    ElMessageBox.confirm(
        '确定删除该员工吗？',
        'Warning',
        {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
        }
    )
    .then(async() => {
        const result = await deleteEmpByIdApi(selectedIds.value);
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
    <h1>员工管理</h1>
    <!-- 搜索框 -->
    <div class="container">
        <el-form :inline="true" :model="searchEmp" class="demo-form-inline">
            <el-form-item label="姓名">
            <el-input v-model="searchEmp.user" placeholder="请输入员工姓名" clearable />
            </el-form-item>
            <el-form-item label="性别">
            <el-select v-model="searchEmp.gender" placeholder="请选择" clearable>
                <el-option label="男" value="1" />
                <el-option label="女" value="2" />
            </el-select>
            </el-form-item>
            <el-form-item label="入职时间">
            <el-date-picker
                v-model="searchEmp.date"
                type="daterange"
                range-separator="到"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                :size="size"
                value-format="YYYY-MM-DD"
            />
            </el-form-item>
            <el-form-item>
            <el-button type="primary" @click="search">查询</el-button>
            <el-button type="info" @click="clear">清空</el-button>
            </el-form-item>
        </el-form>
    </div>

    <!-- 功能按钮 -->
    <div class="container">
        <el-button @click="addEmp" type="primary">+添加员工</el-button>
        <el-button @click="delByIds" type="primary">-批量删除</el-button>
    </div>

    <!-- 数据展示列表 -->
    <div class="container">
        <!-- {{ selectedIds }} -->
        <el-table :data="empList" border stripe style="width: 100%" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="50" />
            <el-table-column label="序号" type="index" width="80" align="center"></el-table-column>
            <el-table-column label="姓名" prop="name" width="100" align="center"></el-table-column>
            <el-table-column label="姓别" width="80" align="center">
                <template #default="scope">
                    {{ scope.row.gender == 1 ? '男' : '女' }}
                </template>
            </el-table-column>
            <el-table-column label="头像" width="160" align="center">
                <template #default="scope">
                    <img :src="scope.row.image" style="width: 40px; height: 40px;">
                </template>
            </el-table-column>
            <el-table-column label="所属部门" prop="deptName" width="160" align="center"></el-table-column>
            <el-table-column label="职位" prop="job" width="160" align="center">
                <template #default="scope">
                    <span v-if="scope.row.job == 1">班主任</span>
                    <span v-else-if="scope.row.job == 2">讲师</span>
                    <span v-else-if="scope.row.job == 3">学工主管</span>
                    <span v-else-if="scope.row.job == 4">教研主任</span>
                    <span v-else-if="scope.row.job == 5">咨询师</span>
                    <span v-else>其他</span>
                </template>
            </el-table-column>
            <el-table-column label="入职日期" prop="entryDate" width="160" align="center"></el-table-column>
            <el-table-column label="最后操作时间" prop="updateTime" width="200" align="center"></el-table-column>
            <el-table-column label="操作" align="center">
                <template #default="scope">
                    <el-button type="primary" size="small" @click="edit(scope.row.id)">编辑</el-button>
                    <el-button type="danger" size="small" @click="delById(scope.row.id)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
    </div>

    <!-- 分页条 -->
    <div class="demo-pagination-block">
        <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[5,10, 15,20, 25,30, 35,40]"
        :background="background"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        />
    </div>

    <!-- 新增员工/修改员工对话框 -->
    <el-dialog v-model="dialogFormVisible" :title="formTitle">
        <!-- {{ emp }}         -->
        <el-form :model="emp" :rules="rules" ref="empFormRef">
            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="用户名" label-width=80px prop="username">
                        <el-input v-model="emp.username" placeholder="请输入用户名，2-10个字符"/>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="姓名" label-width=80px prop="name">
                        <el-input v-model="emp.name" placeholder="请输入姓名，2-10个字符"/>
                    </el-form-item>
                </el-col>
            </el-row>
            
            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="性别" label-width=80px prop="gender">
                        <el-select v-model="emp.gender" placeholder="请选择" clearable>
                            <el-option v-for="g in genders":key="g.value":label="g.label":value="g.value" />
                        </el-select>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="手机号" label-width=80px prop="phone">
                        <el-input v-model="emp.phone" placeholder="请输入员工手机号"/>
                    </el-form-item>
                </el-col>
            </el-row>
            
            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="职位" label-width=80px >
                        <el-select v-model="emp.job" placeholder="请选择" clearable>
                            <el-option v-for="j in jobs":key="j.value":label="j.label":value="j.value" />
                        </el-select>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="薪资" label-width=80px >
                        <el-input v-model="emp.salary" placeholder="请输入员工薪资"/>
                    </el-form-item>
                </el-col>
            </el-row>
            
            <el-row>
                <el-col :span="12">
                    <el-form-item label="所属部门" label-width=80px >
                        <el-select v-model="emp.deptId" placeholder="请选择" clearable>
                            <el-option v-for="d in depts":key="d.id":label="d.name":value="d.id" />
                        </el-select>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="入职日期" label-width=80px >
                        <el-date-picker
                            v-model="emp.entryDate"
                            type="date"
                            placeholder="请选择入职日期"
                        />
                    </el-form-item>
                </el-col>
            </el-row>
            
            <el-row :gutter="20">
                <el-col :span="24">
                    <el-form-item label="头像" label-width=80px >
                        <el-upload
                            class="avatar-uploader"
                            action="/api/upload"
                            :headers="{'token':token}"
                            :show-file-list="false"
                            :on-success="handleAvatarSuccess"
                            :before-upload="beforeAvatarUpload"
                        >
                            <img v-if="emp.image" :src="emp.image" class="avatar" />
                            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
                        </el-upload>
                    </el-form-item>
                </el-col>
            </el-row>


            <el-row>
                <el-col :span="24">
                    <el-form-item label="工作经历" label-width=80px >
                        <el-button type="success" size="small" @click="addExpr">+添加工作经历</el-button>
                    </el-form-item>
                </el-col>
            </el-row>    

            <el-row :gutter="3" v-for="expr,index in emp.exprList">
                <el-col :span="10">
                    <el-form-item label="时间" label-width=80px size="small">
                        <el-date-picker
                            v-model="expr.date"
                            type="daterange"
                            range-separator="到"
                            start-placeholder="开始日期"
                            end-placeholder="结束日期"
                            value-format="YYYY-MM-DD"
                        />
                    </el-form-item>
                </el-col>
                <el-col :span="6">
                    <el-form-item label="公司" label-width=60px size="small">
                        <el-input v-model="expr.company" placeholder="请输入公司"/>
                    </el-form-item>
                </el-col>
                <el-col :span="6">
                    <el-form-item label="职位" label-width=60px size="small">
                        <el-input v-model="expr.job" placeholder="请输入职位"/>
                    </el-form-item>
                </el-col>
                <el-col :span="2">
                    <el-form-item label-width=0px size="small">
                        <el-button type="danger" size="small" @click="delExpr(index)">-删除</el-button>
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
        <template #footer>
        <div class="dialog-footer">
            <el-button type="primary" @click="save">确定</el-button>
            <el-button @click="dialogFormVisible = false">取消</el-button>
        </div>
        </template>
    </el-dialog>
</template>

<style scoped>
.container{
    margin: 20px 0px;
}
.demo-pagination-block + .demo-pagination-block {
  margin-top: 10px;
}
.demo-pagination-block .demonstration {
  margin-bottom: 16px;
}
.avatar-uploader .avatar {
  width: 178px;
  height: 178px;
  display: block;
}

.avatar-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  text-align: center;
}
</style>