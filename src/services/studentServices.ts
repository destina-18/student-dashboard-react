
import api from "./api";


//data siswa
//mengambil semua data siswa
export const getStudents = async () => {
  const response = await api.get("/students");
  return response.data;
};

//menambahkan siswa
export const createStudent = async (data: any) => {
  const response = await api.post("/students", data);
  return response.data;
};

//mengubah data siswa
export const updateStudent = async (
  id: number,
  data: any
) => {
  const response = await api.patch(`/students/${id}`, data);
  return response.data;
};

//menghapus data siswa
export const deleteStudent = async (id: number) => {
  const response = await api.delete(`/students/${id}`);
  return response.data;
};

//dashboard
//mengambil ringkasan dashboard
export const getOverview = async () => {
  const response = await api.get("/overview");
  return response.data;
};

//setting
export interface Settings {
  id?: number;
  school_name: string;
  admin_name: string;
  nip: string;
  email: string;
  academic_year: string;
  semester: string;
}

//mengambil pengaturan sekolah
export const getSettings = async () => {
  const response = await api.get("/settings");
  return response.data;
};

//memperbarui pengaturan sekolah
export const updateSettings = async (data: Settings) => {
  const response = await api.patch("/settings", data);
  return response.data;
};

// Mengubah password admin
export interface ChangePasswordData {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const changePassword = async (data: ChangePasswordData) => {
  const response = await api.patch("/change-password", data);
  return response.data;
};