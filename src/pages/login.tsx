
import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Card,
  TextField,
  Typography,
  Button,
  InputAdornment,
  IconButton,
  Alert,
} from "@mui/material";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";

export default function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  
//handle login
  if (username === "admin" && password === "admin123") {
    sessionStorage.setItem("isLoggedIn", "true");
    sessionStorage.setItem("username", username);
    navigate("/", { replace: true });
  } else {
    setError("Username atau password salah!");
  }
};

  return (
    <Box className="login-container">
      <Card className="login-card" elevation={0}>
        <Box className="login-icon">
          <LockOutlinedIcon />
        </Box>

        <Typography className="login-title">
          Welcome Back!
        </Typography>

        <Typography className="login-subtitle">
          Silakan login untuk mengakses Student Dashboard
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleLogin}>
          <Typography className="field-label">
            Username
          </Typography>

          <TextField
            fullWidth
            placeholder="Masukkan username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError("");
            }}
            required
            className="login-input"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineRoundedIcon />
                  </InputAdornment>
                ),
              },
            }}
          />

          <Typography className="field-label">
            Password
          </Typography>

          <TextField
            fullWidth
            placeholder="Masukkan password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            required
            className="login-input"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? (
                        <VisibilityOffOutlinedIcon />
                      ) : (
                        <VisibilityOutlinedIcon />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            className="login-button"
          >
            Login
          </Button>
        </Box>

        <Typography className="login-footer">
          Student Dashboard © 2026
        </Typography>
      </Card>
    </Box>
  );
}
