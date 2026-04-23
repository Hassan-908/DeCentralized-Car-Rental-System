import BookCar from "./components/BookCar";
import PlanTrip from "./components/PlanTrip";
import PickCar from "./components/PickCar";
import Footer from "./components/Footer";
import { Box } from "@mui/material";
import Hero from "./components/Hero";

function Home() {
  return (
    <>
      <Box component="main" id="home">
        <Hero />
        <BookCar />
        <PlanTrip />
        <PickCar />
        <Footer />
      </Box>
    </>
  );
}

export default Home;
