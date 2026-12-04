
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  Paper,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";

import SchoolIcon from "@mui/icons-material/School";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import BadgeIcon from "@mui/icons-material/Badge";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import SaveIcon from "@mui/icons-material/Save";
import LockResetIcon from "@mui/icons-material/LockReset";

import {
  getSettings,
  updateSettings,
  changePassword,
} from "../services/studentServices";

const PRIMARY = "#b71c1c";
const PRIMARY_DARK = "#921616";

interface Settings {
  school_name: string;
  admin_name: string;
  nip: string;
  email: string;
  academic_year: string;
  semester: string;
}

const initialSettings: Settings = {
  school_name: "",
  admin_name: "",
  nip: "",
  email: "",
  academic_year: "",
  semester: "ganjil",
};

const cardSx = {
  p: { xs: 2.5, sm: 3.5 },
  borderRadius: 4,
  border: "1px solid #f1e3e3",
  boxShadow: "0 4px 20px rgba(183, 28, 28, 0.05)",
};

const primaryButtonSx = {
  backgroundColor: PRIMARY,
  borderRadius: 2,
  px: 3,
  py: 1.2,
  textTransform: "none",
  fontWeight: 600,
  boxShadow: "none",
  "&:hover": {
    backgroundColor: PRIMARY_DARK,
    boxShadow: "none",
  },
};

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography sx={{ fontWeight: 700, fontSize: 17 }}>
        {title}
      </Typography>

      <Typography variant="body2" color="text.secondary">
        {subtitle}
      </Typography>
    </Box>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 2,
          backgroundColor: "#fff5f5",
          color: PRIMARY,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>

        <Typography
          sx={{
            fontWeight: 600,
            fontSize: 14,
            wordBreak: "break-word",
          }}
        >
          {value || "-"}
        </Typography>
      </Box>
    </Box>
  );
}

export default function ProfileContent() {
  const [profile, setProfile] = useState<Settings>(initialSettings);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [password, setPassword] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  // Mengambil data settings dari backend
  const fetchSettings = async () => {
    try {
      setLoading(true);

      const response = await getSettings();
      const data = response.data;

      setProfile({
        school_name: data.school_name || "",
        admin_name: data.admin_name || "",
        nip: data.nip || "",
        email: data.email || "",
        academic_year: data.academic_year || "",
        semester: data.semester || "ganjil",
      });
    } catch (error: any) {
      console.error("Gagal mengambil settings:", error);

      setSnackbar({
        open: true,
        message:
          error.response?.data?.message ||
          "Gagal mengambil data pengaturan!",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Mengubah nilai input
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Menyimpan perubahan ke backend
  const handleSubmitProfile = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setSaving(true);

      const response = await updateSettings(profile);

      if (response.data) {
        setProfile((prev) => ({
          ...prev,
          ...response.data,
          nip: response.data.nip ?? "",
        }));
      }

      setSnackbar({
        open: true,
        message: response.message || "Pengaturan berhasil diperbarui!",
        severity: "success",
      });
    } catch (error: any) {
      console.error("Gagal memperbarui settings:", error);

      setSnackbar({
        open: true,
        message:
          error.response?.data?.message ||
          "Gagal memperbarui pengaturan!",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  // Mengubah password admin
  const handleChangePassword = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (password.newPassword !== password.confirmPassword) {
      setSnackbar({
        open: true,
        message: "Konfirmasi password tidak cocok!",
        severity: "error",
      });
      return;
    }

    try {
      setSavingPassword(true);

      const response = await changePassword(password);

      setSnackbar({
        open: true,
        message: response.message || "Password berhasil diubah!",
        severity: "success",
      });

      setPassword({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error: any) {
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message || "Gagal mengubah password!",
        severity: "error",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  // Tampilan loading
  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <CircularProgress sx={{ color: PRIMARY }} />

        <Typography color="text.secondary">
          Memuat data pengaturan...
        </Typography>
      </Box>
    );
  }

  return (
    <Box className="profile-content">
      {/* Judul */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Pengaturan Profil
        </Typography>

        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          Kelola informasi sekolah dan akun administrator.
        </Typography>
      </Box>

      {/* Kartu Profil */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: "1px solid #f1e3e3",
          boxShadow: "0 4px 20px rgba(183, 28, 28, 0.05)",
          overflow: "hidden",
          isolation: "isolate",
          mb: 3,
        }}
      >
        {/* Banner */}
        <Box
          sx={{
            height: { xs: 100, sm: 130 },
            background: `linear-gradient(120deg, ${PRIMARY} 0%, #e53935 60%, #ff7961 100%)`,
            position: "relative",
            zIndex: 0,
            overflow: "hidden",

            "&::after": {
              content: '""',
              position: "absolute",
              right: -40,
              top: -40,
              width: 180,
              height: 180,
              borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.12)",
            },
          }}
        />

        {/* Area Logo dan Informasi Sekolah */}
        <Box
          sx={{
            px: { xs: 2.5, sm: 4 },
            pb: 3,
            position: "relative",
            zIndex: 2,
            backgroundColor: "#ffffff",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              gap: 2.5,
              mt: { xs: -5, sm: -6 },
              flexWrap: "wrap",
              position: "relative",
              zIndex: 2,
            }}
          >
            {/* Logo Sekolah */}
            <Box
              sx={{
                width: { xs: 90, sm: 110 },
                height: { xs: 90, sm: 110 },
                borderRadius: "50%",
                backgroundColor: PRIMARY_DARK,
                border: "5px solid #ffffff",
                boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                flexShrink: 0,

                // Logo selalu berada di depan banner
                position: "relative",
                zIndex: 3,
              }}
            >
              <SchoolIcon sx={{ fontSize: 55 }} />
            </Box>

            {/* Informasi Profil */}
            <Box
              sx={{
                pt: { xs: 0, sm: 7 },
                position: "relative",
                zIndex: 3,
                minWidth: 0,
              }}
            >
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: 21,
                  wordBreak: "break-word",
                }}
              >
                {profile.school_name}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {profile.admin_name} • {profile.email}
              </Typography>
            </Box>
          </Box>

          {/* Statistik Profil */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 2,
              mt: 3,
              p: 2,
              borderRadius: 3,
              backgroundColor: "#fff8f8",
              position: "relative",
              zIndex: 2,
            }}
          >
            {[
              {
                label: "Tahun Ajaran",
                value: profile.academic_year,
              },
              {
                label: "Semester",
                value: profile.semester,
              },
              {
                label: "NIP",
                value: profile.nip,
              },
            ].map((item) => (
              <Box
                key={item.label}
                sx={{
                  textAlign: "center",
                  minWidth: 0,
                }}
              >
                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: { xs: 12, sm: 16 },
                    wordBreak: "break-word",
                  }}
                  color="primary"
                >
                  {item.value || "-"}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  {item.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Paper>

      {/* Informasi Profil dan Form */}
      <Grid container spacing={3}>
        {/* Informasi Sekolah */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={0} sx={cardSx}>
            <SectionTitle
              title="Tentang Sekolah"
              subtitle="Ringkasan informasi pengaturan"
            />

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ lineHeight: 1.7, mb: 3 }}
            >
              Informasi sekolah dan administrator yang terdaftar
              dalam sistem Student Dashboard.
            </Typography>

            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2.2,
              }}
            >
              <InfoRow
                icon={<SchoolIcon fontSize="small" />}
                label="Nama Sekolah"
                value={profile.school_name}
              />

              <InfoRow
                icon={<PersonIcon fontSize="small" />}
                label="Administrator"
                value={profile.admin_name}
              />

              <InfoRow
                icon={<BadgeIcon fontSize="small" />}
                label="NIP"
                value={profile.nip}
              />

              <InfoRow
                icon={<EmailIcon fontSize="small" />}
                label="Email"
                value={profile.email}
              />

              <InfoRow
                icon={<CalendarMonthIcon fontSize="small" />}
                label="Tahun Ajaran"
                value={profile.academic_year}
              />

              <InfoRow
                icon={<SchoolIcon fontSize="small" />}
                label="Semester"
                value={profile.semester}
              />
            </Box>
          </Paper>
        </Grid>

        {/* Form Pengaturan */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 3,
            }}
          >
            {/* Informasi Sekolah */}
            <Paper elevation={0} sx={cardSx}>
              <SectionTitle
                title="Informasi Sekolah"
                subtitle="Perbarui data sekolah dan administrator"
              />

              <Box
                component="form"
                onSubmit={handleSubmitProfile}
              >
                <Grid container spacing={2.5}>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Nama Sekolah"
                      name="school_name"
                      value={profile.school_name}
                      onChange={handleChange}
                      required
                    />
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      label="Nama Administrator"
                      name="admin_name"
                      value={profile.admin_name}
                      onChange={handleChange}
                      required
                    />
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      label="NIP"
                      name="nip"
                      value={profile.nip}
                      onChange={handleChange}
                      placeholder="Masukkan NIP"
                    />
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Email"
                      name="email"
                      type="email"
                      value={profile.email}
                      onChange={handleChange}
                      required
                    />
                  </Grid>
                </Grid>

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    mt: 3,
                  }}
                >
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={
                      saving ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <SaveIcon />
                      )
                    }
                    disabled={saving}
                    sx={primaryButtonSx}
                  >
                    {saving ? "Menyimpan..." : "Simpan Perubahan"}
                  </Button>
                </Box>
              </Box>
            </Paper>

            {/* Informasi Akademik */}
            <Paper elevation={0} sx={cardSx}>
              <SectionTitle
                title="Informasi Akademik"
                subtitle="Atur tahun ajaran dan semester aktif"
              />

              <Box
                component="form"
                onSubmit={handleSubmitProfile}
              >
                <Grid container spacing={2.5}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      label="Tahun Ajaran"
                      name="academic_year"
                      value={profile.academic_year}
                      onChange={handleChange}
                      placeholder="2026/2027"
                      required
                    />
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      select
                      fullWidth
                      label="Semester"
                      name="semester"
                      value={profile.semester}
                      onChange={handleChange}
                      required
                    >
                      <MenuItem value="ganjil">Ganjil</MenuItem>
                      <MenuItem value="genap">Genap</MenuItem>
                    </TextField>
                  </Grid>
                </Grid>

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    mt: 3,
                  }}
                >
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={
                      saving ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <SaveIcon />
                      )
                    }
                    disabled={saving}
                    sx={primaryButtonSx}
                  >
                    {saving ? "Menyimpan..." : "Simpan Akademik"}
                  </Button>
                </Box>
              </Box>
            </Paper>
          </Box>
        </Grid>
      </Grid>

      {/* Ganti Password Admin */}
      <Paper elevation={0} sx={{ ...cardSx, mt: 3 }}>
        <SectionTitle
          title="Ganti Password Admin"
          subtitle="Ubah password akun administrator."
        />

        <Box component="form" onSubmit={handleChangePassword}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                required
                type="password"
                label="Password Lama"
                value={password.oldPassword}
                onChange={(e) =>
                  setPassword({ ...password, oldPassword: e.target.value })
                }
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                required
                type="password"
                label="Password Baru"
                value={password.newPassword}
                onChange={(e) =>
                  setPassword({ ...password, newPassword: e.target.value })
                }
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                required
                type="password"
                label="Konfirmasi Password Baru"
                value={password.confirmPassword}
                onChange={(e) =>
                  setPassword({
                    ...password,
                    confirmPassword: e.target.value,
                  })
                }
                error={
                  password.confirmPassword !== "" &&
                  password.newPassword !== password.confirmPassword
                }
                helperText={
                  password.confirmPassword !== "" &&
                  password.newPassword !== password.confirmPassword
                    ? "Password tidak cocok"
                    : ""
                }
              />
            </Grid>
          </Grid>

          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={savingPassword}
              startIcon={
                savingPassword ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <LockResetIcon />
                )
              }
              sx={primaryButtonSx}
            >
              {savingPassword ? "Memperbarui..." : "Perbarui Password"}
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Notifikasi */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() =>
          setSnackbar((prev) => ({
            ...prev,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() =>
            setSnackbar((prev) => ({
              ...prev,
              open: false,
            }))
          }
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
