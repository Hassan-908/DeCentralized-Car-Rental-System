import { Box, Button, Chip, Container, Paper, Stack, Typography } from "@mui/material";
import CarHero from "../images/cars-big/toyota_innova_hycross.png";

function Hero() {
  return (
    <Box
      component="section"
      id="hero-section"
      sx={{
        py: { xs: 5, md: 6 },
      }}
    >
      <Container maxWidth={false}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: { xs: 4, md: 6 },
            flexDirection: { xs: "column", lg: "row" },
          }}
        >
          <Box sx={{ flex: 1, maxWidth: 600, width: "100%" }}>
            <Stack spacing={3}>
              <Chip
                label="India-first car rentals"
                sx={{
                  alignSelf: "flex-start",
                  bgcolor: "rgba(255,107,74,0.15)",
                  color: "#ffb7a7",
                  fontWeight: 700,
                }}
              />
              <Box sx={{ maxWidth: 600 }}>
                <Typography variant="h1">
                  Drive across India with one tap.
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 2, maxWidth: 600 }}>
                  Browse Indian market cars, book in INR, and complete checkout through a blockchain payment flow that stays fast, clear, and modern.
                </Typography>
              </Box>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Button href="#pick-section" variant="contained" size="large" sx={{ px: 3.5, py: 1.5 }}>
                  Explore fleet
                </Button>
                <Button href="#booking-section" variant="outlined" size="large" sx={{ px: 3.5, py: 1.5 }}>
                  Book now
                </Button>
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                {[
                  ["₹2,200/day", "Starting rental rate"],
                  ["10K+", "Happy trips planned"],
                  ["Mumbai • Delhi • Bangalore", "Popular pickup cities"],
                ].map(([value, label]) => (
                  <Paper
                    key={label}
                    elevation={0}
                    sx={{
                      p: 3,
                      minWidth: 180,
                      borderRadius: 2.5,
                      bgcolor: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
                    }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {label}
                    </Typography>
                  </Paper>
                ))}
              </Stack>
            </Stack>
          </Box>

          <Box sx={{ flex: 1, maxWidth: 500, width: "100%" }}>
            <Box
              sx={{
                position: "relative",
                minHeight: { xs: 320, md: 500 },
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  inset: { xs: 16, md: 36 },
                  borderRadius: "32px",
                  background:
                    "radial-gradient(circle at 30% 20%, rgba(255,107,74,0.28), transparent 32%), radial-gradient(circle at 70% 80%, rgba(124,58,237,0.24), transparent 28%), rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  backdropFilter: "blur(18px)",
                }}
              />
              <Box
                component="img"
                src={CarHero}
                alt="Indian car rental hero"
                sx={{
                  position: "relative",
                  width: "100%",
                  maxWidth: 500,
                  objectFit: "contain",
                  filter: "drop-shadow(0 36px 60px rgba(0,0,0,0.35))",
                  transform: "translateY(6px)",
                }}
              />
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

export default Hero;
