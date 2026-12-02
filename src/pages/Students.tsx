
import { useEffect, useMemo, useState } from "react";

import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  MenuItem,
  Button,
  Paper,
  Alert,
  CircularProgress,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";

import StudentTable from "../components/StudentTable";
import type { Student } from "../data/student";

import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} from "../services/studentServices";

type StatusFilter = "Semua" | "Aktif" | "Cuti" | "Nonaktif";

interface ApiStudent {
  id: number;
  nis: string;
  name: string;
  class: string;
  gender: string;
  status: string;
}

// Konversi data backend ke frontend
const mapStudent = (student: ApiStudent): Student => {
  const gender =
    student.gender.toLowerCase() === "male"
      ? "Laki-laki"
      : student.gender.toLowerCase() === "female"
        ? "Perempuan"
        : (student.gender as Student["gender"]);

  const status =
    student.status.toLowerCase() === "active"
      ? "Aktif"
      : student.status.toLowerCase() === "inactive"
        ? "Nonaktif"
        : student.status.toLowerCase() === "cuti"
          ? "Cuti"
          : (student.status as Student["status"]);

  return {
    id: student.id,
    name: student.name.trim(),
    nis: student.nis,
    class: student.class.trim(),
    gender,
    status,
  };
};

// Konversi data frontend ke backend
const mapStudentToApi = (student: Omit<Student, "id">) => {
  return {
    nis: student.nis.trim(),
    name: student.name.trim(),
    class: student.class.trim(),

    gender:
      student.gender === "Laki-laki"
        ? "male"
        : "female",

    status:
      student.status === "Aktif"
        ? "active"
        : student.status === "Nonaktif"
          ? "inactive"
          : "cuti",
  };
};

// Mengambil pesan error
const getErrorMessage = (error: unknown) => {
  const apiError = error as {
    response?: {
      data?: {
        message?: string;
      };
    };
  };

  return (
    apiError.response?.data?.message ||
    (error instanceof Error
      ? error.message
      : "Terjadi kesalahan saat menghubungkan ke server.")
  );
};

const statusFilters: StatusFilter[] = [
  "Semua",
  "Aktif",
  "Cuti",
  "Nonaktif",
];

export default function DataSiswaContent() {
  const [studentList, setStudentList] = useState<Student[]>([]);

  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("Semua kelas");

  const [selectedStatus, setSelectedStatus] =
    useState<StatusFilter>("Semua");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Mengambil data siswa dari backend
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getStudents();

      if (response.success && Array.isArray(response.data)) {
        const mappedStudents = response.data.map(
          (student: ApiStudent) => mapStudent(student)
        );

        setStudentList(mappedStudents);
      } else {
        throw new Error(
          response.message || "Gagal mengambil data siswa."
        );
      }
    } catch (err) {
      console.error("Get students error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Ambil data ketika halaman dibuka
  useEffect(() => {
    fetchStudents();
  }, []);

  // Pilihan kelas dari backend
  const classOptions = useMemo(() => {
    return [
      ...new Set(
        studentList.map((student) => student.class)
      ),
    ].sort();
  }, [studentList]);

  // Filter pencarian, kelas, dan status
  const filteredStudents = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return studentList.filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(keyword) ||
        student.nis.toLowerCase().includes(keyword) ||
        student.class.toLowerCase().includes(keyword);

      const matchesClass =
        selectedClass === "Semua kelas" ||
        student.class === selectedClass;

      const matchesStatus =
        selectedStatus === "Semua" ||
        student.status === selectedStatus;

      return (
        matchesSearch &&
        matchesClass &&
        matchesStatus
      );
    });
  }, [
    studentList,
    search,
    selectedClass,
    selectedStatus,
  ]);

  // Validasi NISN siswa
  const validateStudent = (
    student: Omit<Student, "id">,
    excludeId?: number
  ): string => {
    const nisn = student.nis.trim();

    // NISN wajib diisi
    if (!nisn) {
      return "NISN wajib diisi.";
    }

    // NISN hanya boleh angka
    if (!/^[0-9]+$/.test(nisn)) {
      return "NISN hanya boleh berisi angka.";
    }

    // Cek NISN duplikat
    const duplicate = studentList.some(
      (item) =>
        item.nis.trim() === nisn &&
        item.id !== excludeId
    );

    if (duplicate) {
      return "NISN sudah digunakan oleh siswa lain.";
    }

    return "";
  };

  // Reset filter setelah menambah siswa
  const resetFilters = () => {
    setSearch("");
    setSelectedClass("Semua kelas");
    setSelectedStatus("Semua");
  };

  // Tambah siswa
  const handleAddStudent = async (
    newStudent: Omit<Student, "id">
  ) => {
    const validationError = validateStudent(newStudent);

    if (validationError) {
      throw new Error(validationError);
    }

    try {
      setError("");
      setSuccess("");

      const payload = mapStudentToApi(newStudent);

      await createStudent(payload);

      await fetchStudents();

      setSuccess("Data siswa berhasil ditambahkan.");

      resetFilters();
    } catch (err) {
      console.error("Create student error:", err);
      throw new Error(getErrorMessage(err));
    }
  };

  // Edit siswa
  const handleUpdateStudent = async (
    updatedStudent: Student
  ) => {
    const validationError = validateStudent(
      updatedStudent,
      updatedStudent.id
    );

    if (validationError) {
      throw new Error(validationError);
    }

    try {
      setError("");
      setSuccess("");

      const payload = mapStudentToApi(updatedStudent);

      await updateStudent(updatedStudent.id, payload);

      await fetchStudents();

      setSuccess("Data siswa berhasil diperbarui.");
    } catch (err) {
      console.error("Update student error:", err);
      throw new Error(getErrorMessage(err));
    }
  };

  // Hapus siswa
  const handleDeleteStudent = async (id: number) => {
    try {
      setError("");
      setSuccess("");

      await deleteStudent(id);

      await fetchStudents();

      setSuccess("Data siswa berhasil dihapus.");
    } catch (err) {
      console.error("Delete student error:", err);
      alert(getErrorMessage(err));
    }
  };

  return (
    <Box className="data-siswa-content">

      {/* Judul halaman */}
      <Box sx={{ mb: 2.5 }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: "#252525",
          }}
        >
          Data Siswa
        </Typography>

        <Typography
          variant="body2"
          sx={{
            mt: 0.5,
            color: "#888",
            fontSize: 12,
          }}
        >
          Kelola dan lihat seluruh informasi siswa.
        </Typography>
      </Box>

      {/* Notifikasi berhasil */}
      {success && (
        <Alert
          severity="success"
          onClose={() => setSuccess("")}
          sx={{ mb: 2 }}
        >
          {success}
        </Alert>
      )}

      {/* Notifikasi error */}
      {error && (
        <Alert
          severity="error"
          onClose={() => setError("")}
          sx={{ mb: 2 }}
        >
          {error}
        </Alert>
      )}

      {/* Pencarian dan filter */}
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          mb: 1.5,
          border: "1px solid #f1e4e4",
          borderRadius: "9px",
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <TextField
          size="small"
          placeholder="Cari nama, NISN, atau kelas..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            flex: 1,
            minWidth: { xs: "100%", sm: 220 },
            "& .MuiOutlinedInput-root": {
              backgroundColor: "#fffafa",
              fontSize: 11,
              borderRadius: "7px",
            },
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon
                    sx={{ fontSize: 17, color: "#999" }}
                  />
                </InputAdornment>
              ),
            },
          }}
        />

        {/* Filter kelas */}
        <TextField
          select
          size="small"
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          sx={{
            width: { xs: "100%", sm: 125 },
            "& .MuiOutlinedInput-root": {
              fontSize: 11,
              borderRadius: "7px",
            },
          }}
        >
          <MenuItem value="Semua kelas">
            Semua kelas
          </MenuItem>

          {classOptions.map((className) => (
            <MenuItem key={className} value={className}>
              {className}
            </MenuItem>
          ))}
        </TextField>

        {/* Filter status */}
        <Box
          sx={{
            display: "flex",
            gap: 0.7,
            ml: { xs: 0, sm: "auto" },
            flexWrap: "wrap",
          }}
        >
          {statusFilters.map((status) => {
            const active = selectedStatus === status;

            return (
              <Button
                key={status}
                size="small"
                variant={active ? "contained" : "outlined"}
                onClick={() => setSelectedStatus(status)}
                sx={{
                  minWidth: "auto",
                  px: 1.3,
                  py: 0.55,
                  borderRadius: "20px",
                  fontSize: 10,
                  textTransform: "none",
                  boxShadow: "none",
                  backgroundColor: active ? "#feecec" : "#fff",
                  color: active ? "#b91c1c" : "#666",
                  borderColor: active ? "#f5d1d1" : "#eeeeee",
                  "&:hover": {
                    backgroundColor: "#fff0f0",
                    borderColor: "#efcaca",
                    boxShadow: "none",
                  },
                }}
              >
                {status}
              </Button>
            );
          })}
        </Box>
      </Paper>

      {/* Loading */}
      {loading && studentList.length === 0 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 1,
            py: 4,
          }}
        >
          <CircularProgress size={22} />

          <Typography
            variant="body2"
            color="text.secondary"
          >
            Memuat data siswa...
          </Typography>
        </Box>
      )}

      {/* Tabel dan fitur CRUD */}
      {(!loading || studentList.length > 0) && (
        <StudentTable
          students={filteredStudents}
          onAddStudent={handleAddStudent}
          onUpdateStudent={handleUpdateStudent}
          onDeleteStudent={handleDeleteStudent}
        />
      )}

      {/* Jumlah data */}
      <Typography
        variant="caption"
        sx={{
          display: "block",
          mt: 1,
          color: "#999",
          fontSize: 10,
        }}
      >
        Menampilkan {filteredStudents.length} dari{" "}
        {studentList.length} siswa
      </Typography>
    </Box>
  );
}
