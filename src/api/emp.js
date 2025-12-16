import request from "@/utils/request";


// 查询员工列表
export const getEmpListApi = (page,pageSize,name,gender,begin,end) => 
    request.get(`/emps?page=${page}&pageSize=${pageSize}&name=${name}&gender=${gender}&begin=${begin}&end=${end}`);

// 添加员工
export const addEmpApi = (emp) => request.post('/emps', emp);

// 根据id查询员工
export const getEmpByIdApi = (id) => request.get(`/emps/${id}`);

// 修改员工
export const updateEmpApi = (emp) => request.put('/emps', emp);

// 删除员工
export const deleteEmpByIdApi = (ids) => request.delete(`/emps?ids=${ids}`);
