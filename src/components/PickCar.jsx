import { useState } from "react";
import CarBox from "./CarBox";
import { CAR_DATA } from "./CarData";
import { Box, Button, Container, Paper, Stack, Typography } from "@mui/material";

const cars = [
  { label: "Swift", active: "FirstCar" },
  { label: "Creta", active: "SecondCar" },
  { label: "Thar", active: "ThirdCar" },
  { label: "Innova Hycross", active: "FourthCar" },
  { label: "Nexon", active: "FifthCar" },
  { label: "City", active: "SixthCar" },
];

function PickCar() {
  const [active, setActive] = useState("FirstCar");

  return (
    <>
      <Box component="section" id="pick-section" sx={{ py: { xs: 5, md: 6 } }}>
        <Container maxWidth={false}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 3 },
              borderRadius: 2.5,
              border: "1px solid rgba(255,255,255,0.08)",
              bgcolor: "rgba(10, 18, 32, 0.7)",
              backdropFilter: "blur(18px)",
              boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
            }}
          >
            <Stack spacing={2.5}>
              <Box sx={{ maxWidth: 760 }}>
                <Typography variant="overline" sx={{ color: "primary.main", fontWeight: 800, letterSpacing: "0.2em" }}>
                  Vehicle lineup
                </Typography>
                <Typography variant="h2" sx={{ mt: 1, mb: 1.5 }}>
                  Premium fleet, instantly selectable.
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 700 }}>
                  Compare the most popular Indian rental cars, then jump straight into booking with a cleaner, faster rental flow.
                </Typography>
              </Box>

              <Stack direction={{ xs: "column", lg: "row" }} spacing={2} alignItems="stretch">
                <Paper
                  elevation={0}
                  sx={{
                    p: 0.75,
                    borderRadius: 4,
                    bgcolor: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    width: { xs: "100%", lg: 260 },
                    flexShrink: 0,
                    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
                  }}
                >
                  <Stack spacing={0.75}>
                    {cars.map((carItem) => (
                      <Button
                        key={carItem.active}
                        onClick={() => setActive(carItem.active)}
                        variant={active === carItem.active ? "contained" : "text"}
                        sx={{
                          justifyContent: "flex-start",
                          py: 1,
                          px: 1.25,
                          fontWeight: 700,
                          color: active === carItem.active ? "#fff" : "text.primary",
                          bgcolor: active === carItem.active ? "primary.main" : "transparent",
                        }}
                      >
                        {carItem.label}
                      </Button>
                    ))}
                  </Stack>
                </Paper>

                <Box sx={{ flex: 1, width: "100%", minWidth: 0 }}>
                  {active === "FirstCar" && <CarBox data={CAR_DATA} carID={0} />}
                  {active === "SecondCar" && <CarBox data={CAR_DATA} carID={1} />}
                  {active === "ThirdCar" && <CarBox data={CAR_DATA} carID={2} />}
                  {active === "FourthCar" && <CarBox data={CAR_DATA} carID={3} />}
                  {active === "FifthCar" && <CarBox data={CAR_DATA} carID={4} />}
                  {active === "SixthCar" && <CarBox data={CAR_DATA} carID={5} />}
                </Box>
              </Stack>
            </Stack>
          </Paper>
        </Container>
      </Box>
    </>
  );
}

export default PickCar;
