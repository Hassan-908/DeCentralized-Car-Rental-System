import { useState } from "react";
import { Box, Button, Card, CardActions, CardContent, CardMedia, CircularProgress, Grid, Paper, Stack, Typography } from "@mui/material";

const formatIndianCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

function CarBox({ data, carID }) {
  const [carLoad, setCarLoad] = useState(true);
  return (
    <>
      {data[carID].map((car, id) => (
        <Card
          key={id}
          elevation={0}
          sx={{
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.08)",
            bgcolor: "rgba(10, 18, 32, 0.82)",
            backdropFilter: "blur(18px)",
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "0.95fr 1.05fr" },
            gap: { xs: 1.5, md: 0 },
            alignItems: "stretch",
            minHeight: { md: 380 },
            borderRadius: 2.5,
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
          }}
        >
          <Box sx={{ position: "relative", minHeight: 260, p: { xs: 1.5, md: 2 } }}>
            {carLoad && (
              <Stack alignItems="center" justifyContent="center" sx={{ position: "absolute", inset: 0, zIndex: 1 }}>
                <CircularProgress size={42} thickness={4} sx={{ color: "primary.main" }} />
              </Stack>
            )}
            <CardMedia
              component="img"
              image={car.img}
              alt={car.name}
              onLoad={() => setCarLoad(false)}
              sx={{
                height: "100%",
                minHeight: 260,
                objectFit: "contain",
                opacity: carLoad ? 0 : 1,
                transition: "opacity 220ms ease",
                filter: "drop-shadow(0 24px 42px rgba(0,0,0,0.28))",
              }}
            />
          </Box>

          <CardContent sx={{ p: { xs: 2.25, md: 2.5 }, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <Stack spacing={1.75}>
              <Box>
                <Typography variant="overline" sx={{ color: "primary.main", fontWeight: 800, letterSpacing: "0.18em" }}>
                  Premium rental
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1.05, mt: 0.5 }}>
                  {data[carID][0].name}
                </Typography>
              </Box>

              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 2.5,
                  bgcolor: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  {formatIndianCurrency(Number(car.price))}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  per day
                </Typography>
              </Paper>

              <Grid container spacing={1.25}>
                {[
                  ["Model", car.model],
                  ["Mark", car.mark],
                  ["Year", car.year],
                  ["Doors", car.doors],
                  ["AC", car.air],
                  ["Transmission", car.transmission],
                  ["Fuel", car.fuel],
                ].map(([label, value]) => (
                  <Grid item xs={6} key={label}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.75,
                        borderRadius: 2,
                        bgcolor: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.06)",
                      }}
                    >
                      <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                        {label}
                      </Typography>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {value}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Stack>

            <CardActions sx={{ px: 0, pt: 3 }}>
              <Button href="#booking-section" variant="contained" size="large" fullWidth sx={{ py: 1.2 }}>
                Book now
              </Button>
            </CardActions>
          </CardContent>
        </Card>
      ))}
    </>
  );
}

export default CarBox;
