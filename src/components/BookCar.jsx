import { useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import { useNavigate } from "react-router-dom";
import { CAR_DATA } from "./CarData";
import { CircularProgress } from "@mui/material";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";

import contractABI from "../ABI/abi.json";

const contractAddress = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
const HARDHAT_FUNDER_PRIVATE_KEY = "0xde9be858da4a475276426320d5e9262ecfc3ba460bfac56360bfa6c4c28b4ee0";
const EMAIL_API_URL = process.env.REACT_APP_EMAIL_API_URL || "http://localhost:5000";
let autoFundAttempted = false;

const formatIndianCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const formatIndianDate = (value) =>
  value
    ? (() => {
        const date = new Date(value);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
      })()
    : "";

const DAY_MS = 24 * 60 * 60 * 1000;
const DAILY_ETH_RATES = {
  Swift: "0.0088",
  Creta: "0.014",
  Thar: "0.026",
  "Innova Hycross": "0.032",
  Nexon: "0.012",
  City: "0.0112",
};

const normalizeCarKey = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const carCatalog = CAR_DATA.map((entry) => entry[0]).filter(Boolean);

const findCarByType = (carType) => {
  const target = normalizeCarKey(carType);
  if (!target) {
    return null;
  }

  return (
    carCatalog.find((car) => normalizeCarKey(car.name) === target) ||
    carCatalog.find((car) => normalizeCarKey(`${car.mark} ${car.name}`) === target)
  );
};

const getRentalDays = (pickTime, dropTime) => {
  if (!pickTime || !dropTime) {
    return 0;
  }

  const pickDate = new Date(pickTime);
  const dropDate = new Date(dropTime);
  const differenceInDays = Math.ceil((dropDate.getTime() - pickDate.getTime()) / DAY_MS);

  return Number.isFinite(differenceInDays) && differenceInDays > 0 ? differenceInDays : 0;
};

const hasWeekendInRange = (pickTime, dropTime) => {
  if (!pickTime || !dropTime) {
    return false;
  }

  const currentDate = new Date(pickTime);
  const endDate = new Date(dropTime);

  while (currentDate < endDate) {
    const day = currentDate.getDay();
    if (day === 0 || day === 6) {
      return true;
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return false;
};

const calculatePriceQuote = (carType, pickTime, dropTime) => {
  const selectedCar = findCarByType(carType);

  const rentalDays = getRentalDays(pickTime, dropTime);

  if (!selectedCar || rentalDays === 0) {
    return null;
  }

  const dailyRentInr = Number(selectedCar.price);
  const basePriceInr = dailyRentInr * rentalDays;
  const weekendSurchargeApplied = hasWeekendInRange(pickTime, dropTime);
  const weekendSurchargeInr = weekendSurchargeApplied ? basePriceInr * 0.1 : 0;
  const afterWeekendInr = basePriceInr + weekendSurchargeInr;
  const longBookingDiscountApplied = rentalDays > 5;
  const longBookingDiscountInr = longBookingDiscountApplied ? afterWeekendInr * 0.05 : 0;
  const totalPriceInr = afterWeekendInr - longBookingDiscountInr;
  const dailyRateEth = DAILY_ETH_RATES[selectedCar.name];
  if (!dailyRateEth) {
    return null;
  }
  const basePriceWei = ethers.utils.parseEther(dailyRateEth).mul(rentalDays);
  const weekendSurchargeWei = weekendSurchargeApplied
    ? basePriceWei.mul(10).div(100)
    : ethers.BigNumber.from(0);
  const afterWeekendWei = basePriceWei.add(weekendSurchargeWei);
  const longBookingDiscountWei = longBookingDiscountApplied
    ? afterWeekendWei.mul(5).div(100)
    : ethers.BigNumber.from(0);
  const totalPriceWei = afterWeekendWei.sub(longBookingDiscountWei);

  return {
    carName: selectedCar.name,
    dailyRentInr,
    rentalDays,
    basePriceInr,
    weekendSurchargeApplied,
    weekendSurchargeInr,
    longBookingDiscountApplied,
    longBookingDiscountInr,
    totalPriceInr,
    totalPriceEth: ethers.utils.formatEther(totalPriceWei),
    totalPriceWei,
  };
};

const ensureHardhatNetwork = async () => {
  if (!window.ethereum) {
    throw new Error("MetaMask is not available.");
  }

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: "0x7A69" }],
    });
  } catch (error) {
    if (error?.code === 4902) {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: "0x7A69",
            chainName: "Hardhat Localhost",
            rpcUrls: ["http://127.0.0.1:8545"],
            nativeCurrency: {
              name: "ETH",
              symbol: "ETH",
              decimals: 18,
            },
          },
        ],
      });
      return;
    }

    throw error;
  }
};

const getNetworkReadyProvider = async () => {
  await ensureHardhatNetwork();
  return new ethers.providers.Web3Provider(window.ethereum);
};

function BookCar() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const [emailStatus, setEmailStatus] = useState("idle");
  const [emailFeedback, setEmailFeedback] = useState("");
  const [nextLocationType, setNextLocationType] = useState("pickup");
  const [locationCoords, setLocationCoords] = useState({
    pickUp: null,
    dropOff: null,
  });
  const [bookingForm, setBookingForm] = useState({
    carType: "",
    pickUp: "",
    dropOff: "",
    pickTime: "",
    dropTime: "",
  });

  const [personalForm, setPersonalForm] = useState({
    name: "",
    lastName: "",
    phone: "",
    license: "",
    email: "",
    address: "",
    city: "",
    zipcode: "",
  });

  const { carType, pickUp, dropOff, pickTime, dropTime } = bookingForm;
  const { name, lastName, phone, license, email, address, city, zipcode } = personalForm;
  const googleMapsApiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || "";
  const { isLoaded: isMapLoaded, loadError: mapLoadError } = useJsApiLoader({
    id: "bookcar-google-map",
    googleMapsApiKey,
  });
  const priceQuote = useMemo(
    () => calculatePriceQuote(carType, pickTime, dropTime),
    [carType, pickTime, dropTime]
  );
  const selectedCarDetails = useMemo(() => findCarByType(carType), [carType]);
  const rentalDays = useMemo(() => getRentalDays(pickTime, dropTime), [pickTime, dropTime]);

  const handleBookingChange = (e) => {
    const { name, value } = e.target;
    setBookingForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePersonalChange = (e) => {
    const { name, value } = e.target;
    setPersonalForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const reverseGeocode = async (lat, lng) => {
    if (!window.google?.maps) {
      throw new Error("Google Maps unavailable");
    }

    const geocoder = new window.google.maps.Geocoder();
    const response = await geocoder.geocode({
      location: { lat, lng },
    });

    if (!response.results?.[0]) {
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    }

    return response.results[0].formatted_address;
  };

  const handleMapClick = async (event) => {
    const lat = event.latLng?.lat();
    const lng = event.latLng?.lng();

    if (typeof lat !== "number" || typeof lng !== "number") {
      return;
    }

    const targetField = nextLocationType === "pickup" ? "pickUp" : "dropOff";
    const coords = { lat, lng };

    try {
      const address = await reverseGeocode(lat, lng);
      setBookingForm((prev) => ({
        ...prev,
        [targetField]: address,
      }));
      setLocationCoords((prev) => ({
        ...prev,
        [targetField]: coords,
      }));
      setNextLocationType((prev) => (prev === "pickup" ? "dropoff" : "pickup"));
    } catch (error) {
      console.error("Reverse geocoding failed:", error);
    }
  };

  const handleAutoFill = () => {
    setPersonalForm((prev) => ({
      ...prev,
      name: "Hassan",
      lastName: "Shaikh",
      email: "hzam9080@gmail.com",
      address: "Kalyan",
      city: "Mumbai",
      zipcode: "421301",
      phone: "9876543210",
      license: "MH12AB1234",
    }));
  };

  const storeBooking = (bookingPayload) => {
    const existingBookings = JSON.parse(localStorage.getItem("bookings") || "[]");
    const updatedBookings = [bookingPayload, ...existingBookings].slice(0, 20);
    localStorage.setItem("bookings", JSON.stringify(updatedBookings));
    localStorage.setItem("latestBooking", JSON.stringify(bookingPayload));
  };

  const sendConfirmationEmail = async (bookingRecord, activePersonalForm) => {
    setEmailStatus("sending");
    setEmailFeedback("Sending email...");

    try {
      const response = await fetch(`${EMAIL_API_URL}/send-confirmation-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: `${activePersonalForm.name} ${activePersonalForm.lastName}`.trim(),
          email: activePersonalForm.email,
          car: bookingRecord.carName,
          pickup: bookingRecord.pickUp,
          drop: bookingRecord.dropOff,
          dates: `${formatIndianDate(bookingRecord.pickTime)} - ${formatIndianDate(bookingRecord.dropTime)}`,
          priceInr: bookingRecord.totalPriceInr,
          priceEth: Number(bookingRecord.totalPriceEth).toFixed(6),
          bookingId: bookingRecord.bookingId,
          transactionHash: bookingRecord.transactionHash,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.success) {
        throw new Error(payload.error || "Email API request failed");
      }

      setEmailStatus("success");
      setEmailFeedback("Email sent successfully");
      return {
        status: "success",
        message: "Email sent successfully",
      };
    } catch (error) {
      console.error("Email send failed:", error);
      setEmailStatus("error");
      setEmailFeedback("Booking confirmed, but email could not be sent right now.");
      return {
        status: "error",
        message: "Booking confirmed, but email could not be sent right now.",
      };
    }
  };

  const openModal = (e) => {
    if (e?.preventDefault) {
      e.preventDefault();
    }
    const errorMsg = document.querySelector(".error-message");
    const now = new Date();
    const pickDate = pickTime ? new Date(pickTime) : null;
    const dropDate = dropTime ? new Date(dropTime) : null;

    if (!pickUp || !dropOff || !pickTime || !dropTime || !carType) {
      errorMsg.style.display = "flex";
      errorMsg.textContent = "Missing field";
    } else if (!pickDate || !dropDate || pickDate >= dropDate || pickDate < now) {
      errorMsg.style.display = "flex";
      errorMsg.textContent = "Invalid date range";
    } else {
      setEmailStatus("idle");
      setEmailFeedback("");
      setSubmitAttempted(false);
      setModal(true);
      const modalDiv = document.querySelector(".booking-modal");
      modalDiv.scroll(0, 0);
      errorMsg.style.display = "none";
    }
  };

  const closeModal = () => {
    setModal(false);
  };

  useEffect(() => {
    document.body.style.overflow = modal ? "hidden" : "auto";
  }, [modal]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const autoFundAccount = async () => {
      if (autoFundAttempted) {
        return;
      }

      autoFundAttempted = true;

      try {
        const provider = await getNetworkReadyProvider();
        const network = await provider.getNetwork();
        if (network.chainId !== 31337) {
          console.log("Auto-fund skipped: not connected to Hardhat localhost.");
          return;
        }

        const accounts = await provider.listAccounts();
        const userAddress = accounts[0];

        if (!userAddress) {
          console.log("Auto-fund skipped: no connected MetaMask account.");
          return;
        }

        const balance = await provider.getBalance(userAddress);
        if (!balance.isZero()) {
          console.log("Auto-fund skipped: connected account already has ETH.");
          return;
        }

        const funderWallet = new ethers.Wallet(HARDHAT_FUNDER_PRIVATE_KEY, provider);
        const transaction = await funderWallet.sendTransaction({
          to: userAddress,
          value: ethers.utils.parseEther("10"),
        });

        await transaction.wait();
        console.log(`Auto-fund succeeded for ${userAddress}: ${transaction.hash}`);
      } catch (error) {
        console.error("Auto-fund failed:", error);
      }
    };

    autoFundAccount();
  }, []);

  useEffect(() => {
    const verifyConnection = async () => {
      try {
        const provider = await getNetworkReadyProvider();
        const signer = provider.getSigner();
        const carRentalContract = new ethers.Contract(contractAddress, contractABI, signer);

        console.log("Contract address:", carRentalContract.address);
        console.log(carRentalContract.interface.fragments);

        const accounts = await provider.listAccounts();
        const connectedAccount = accounts[0];
        if (connectedAccount) {
          console.log("Calling function:", "bookings");
          const booking = await carRentalContract.bookings(connectedAccount);
          console.log("View function bookings() result:", booking);
        }
      } catch (error) {
        console.error("Contract connection check failed:", error?.reason || error?.message || error);
      }
    };

    verifyConnection();
  }, []);

  const confirmBooking = async (e) => {
    if (e?.preventDefault) {
      e.preventDefault();
    }

    setSubmitAttempted(true);

    const activeBookingForm = bookingForm;
    const activePersonalForm = personalForm;
    const activeCarType = activeBookingForm.carType;
    const activePickTime = activeBookingForm.pickTime;
    const activeDropTime = activeBookingForm.dropTime;

    const errorMsg = document.querySelector(".error-message");
    const hasMissingBookingFields = Object.values(activeBookingForm).some(
      (value) => String(value).trim() === ""
    );
    const hasMissingPersonalFields = Object.values(activePersonalForm).some(
      (value) => String(value).trim() === ""
    );
    const pickDate = activePickTime ? new Date(activePickTime) : null;
    const dropDate = activeDropTime ? new Date(activeDropTime) : null;

    if (hasMissingBookingFields || hasMissingPersonalFields) {
      errorMsg.style.display = "flex";
      errorMsg.textContent = "Missing field";
      return;
    }

    if (!pickDate || !dropDate || pickDate >= dropDate) {
      errorMsg.style.display = "flex";
      errorMsg.textContent = "Invalid date range";
      return;
    }

    try {
      setIsSubmitting(true);
      const provider = await getNetworkReadyProvider();
      const signer = provider.getSigner();
      const carRentalContract = new ethers.Contract(contractAddress, contractABI, signer);
      console.log(carRentalContract.interface.fragments);

      const activePriceQuote = calculatePriceQuote(activeCarType, activePickTime, activeDropTime);

      if (!activePriceQuote) {
        errorMsg.style.display = "flex";
        errorMsg.textContent = "Missing pricing details";
        return;
      }

      const pickUpDateInSeconds = new Date(activePickTime).getTime() / 1000;
      const dropOffDateInSeconds = new Date(activeDropTime).getTime() / 1000;

      console.log(
        `Total cost: INR ${formatIndianCurrency(activePriceQuote.totalPriceInr)} (~${Number(activePriceQuote.totalPriceEth).toFixed(6)} ETH)`
      );
      console.log("Calling function:", "bookCar");

      const tx = await carRentalContract.bookCar(
        activeCarType,
        pickUpDateInSeconds,
        dropOffDateInSeconds,
        {
          value: activePriceQuote.totalPriceWei,
          gasLimit: 300000,
        }
      );

      console.log("Transaction sent:", tx.hash);
      await tx.wait();
      console.log("Transaction confirmed");

      const bookingRecord = {
        bookingId: tx.hash,
        transactionHash: tx.hash,
        carName: activeCarType,
        pickUp: activeBookingForm.pickUp,
        dropOff: activeBookingForm.dropOff,
        pickTime: activePickTime,
        dropTime: activeDropTime,
        totalPriceInr: activePriceQuote.totalPriceInr,
        totalPriceEth: activePriceQuote.totalPriceEth,
        status: "Confirmed",
        createdAt: new Date().toISOString(),
      };

      storeBooking(bookingRecord);

      const emailResult = await sendConfirmationEmail(bookingRecord, activePersonalForm);

      errorMsg.style.display = "none";
      setModal(false);
      navigate("/booking-confirmation", {
        state: {
          transactionHash: tx.hash,
          booking: bookingRecord,
          emailStatus: emailResult.status,
          emailMessage: emailResult.message,
        },
      });
    } catch (err) {
      console.error(err);
      console.error("Payment error:", err?.reason || err?.message || err);
      errorMsg.style.display = "flex";
      errorMsg.textContent = "Payment failed";
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasPersonalFieldError = (fieldName) =>
    submitAttempted && String(personalForm[fieldName] || "").trim() === "";

  const imgUrl = selectedCarDetails?.img || "";

  return (
    <>
      <section id="booking-section" className="book-section">
        <div
          onClick={closeModal}
          className={`modal-overlay ${modal ? "active-modal" : ""}`}
        ></div>

        <div className="container">
          <div className="book-content">
            <div className="book-content__box">
              <h2>Book your ride in India</h2>

              <p className="error-message">
                All fields required! <i className="fa-solid fa-xmark"></i>
              </p>

              <form className="box-form">
                <div className="box-form__car-type">
                  <label>
                    <i className="fa-solid fa-car"></i> &nbsp; Select Your Car
                    Type <b>*</b>
                  </label>
                  <select name="carType" value={carType} onChange={handleBookingChange}>
                    <option value="">Select your car</option>
                    {carCatalog.map((car) => (
                      <option key={car.name} value={car.name}>
                        {car.mark} {car.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="box-form__car-type">
                  <label>
                    <i className="fa-solid fa-location-dot"></i> &nbsp; Pick-up City{" "}
                    <b>*</b>
                  </label>
                  <p style={{ fontSize: "1.4rem", color: "#c8d2e0" }}>
                    Pick-up: {pickUp || "Tap the map to choose"}
                  </p>
                </div>

                <div className="box-form__car-type">
                  <label>
                    <i className="fa-solid fa-location-dot"></i> &nbsp; Drop-off City{" "}
                    <b>*</b>
                  </label>
                  <p style={{ fontSize: "1.4rem", color: "#c8d2e0" }}>
                    Drop-off: {dropOff || "Tap the map to choose"}
                  </p>
                </div>

                <div className="box-form__car-type" style={{ gridColumn: "1 / -1" }}>
                  <label>
                    <i className="fa-solid fa-map-location-dot"></i> &nbsp; Select Locations on Map <b>*</b>
                  </label>
                  <p style={{ fontSize: "1.3rem", marginBottom: "1rem", color: "#a9b4c7" }}>
                    Click map to set: <b>{nextLocationType === "pickup" ? "Pick-up (green)" : "Drop-off (red)"}</b>
                  </p>

                  {!googleMapsApiKey && (
                    <p style={{ color: "#ffb4a6", fontSize: "1.3rem" }}>
                      Add REACT_APP_GOOGLE_MAPS_API_KEY to use map location selection.
                    </p>
                  )}

                  {mapLoadError && (
                    <p style={{ color: "#ffb4a6", fontSize: "1.3rem" }}>
                      Failed to load Google Maps.
                    </p>
                  )}

                  {googleMapsApiKey && isMapLoaded && !mapLoadError && (
                    <GoogleMap
                      mapContainerStyle={{ width: "100%", height: "320px", borderRadius: "14px" }}
                      center={locationCoords.pickUp || { lat: 19.076, lng: 72.8777 }}
                      zoom={5}
                      onClick={handleMapClick}
                      options={{
                        streetViewControl: false,
                        mapTypeControl: false,
                        fullscreenControl: false,
                      }}
                    >
                      {locationCoords.pickUp && (
                        <Marker
                          position={locationCoords.pickUp}
                          icon={{ url: "https://maps.google.com/mapfiles/ms/icons/green-dot.png" }}
                          title="Pickup Location"
                        />
                      )}
                      {locationCoords.dropOff && (
                        <Marker
                          position={locationCoords.dropOff}
                          icon={{ url: "https://maps.google.com/mapfiles/ms/icons/red-dot.png" }}
                          title="Drop Location"
                        />
                      )}
                    </GoogleMap>
                  )}

                  <div style={{ marginTop: "1rem", fontSize: "1.3rem", color: "#c8d2e0" }}>
                    <p>
                      <b>Pickup:</b> {pickUp || "Not selected"}
                      {locationCoords.pickUp
                        ? ` (${locationCoords.pickUp.lat.toFixed(4)}, ${locationCoords.pickUp.lng.toFixed(4)})`
                        : ""}
                    </p>
                    <p>
                      <b>Drop-off:</b> {dropOff || "Not selected"}
                      {locationCoords.dropOff
                        ? ` (${locationCoords.dropOff.lat.toFixed(4)}, ${locationCoords.dropOff.lng.toFixed(4)})`
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="box-form__car-time">
                  <label htmlFor="picktime">
                    <i className="fa-regular fa-calendar-days "></i> &nbsp;
                    Pick-up Date <b>*</b>
                  </label>
                  <input
                    id="picktime"
                    name="pickTime"
                    value={pickTime}
                    onChange={handleBookingChange}
                    type="date"
                  ></input>
                </div>

                <div className="box-form__car-time">
                  <label htmlFor="droptime">
                    <i className="fa-regular fa-calendar-days "></i> &nbsp;
                    Drop-off Date <b>*</b>
                  </label>
                  <input
                    id="droptime"
                    name="dropTime"
                    value={dropTime}
                    onChange={handleBookingChange}
                    type="date"
                  ></input>
                </div>

                <div
                  className="box-form__car-type"
                  style={{
                    gridColumn: "1 / -1",
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "16px",
                    padding: "1.6rem",
                  }}
                >
                  <label>
                    <i className="fa-solid fa-receipt"></i> &nbsp; Price Breakdown
                  </label>

                  {priceQuote ? (
                    <div style={{ display: "grid", gap: "0.9rem", marginTop: "1rem", fontSize: "1.4rem", color: "#d6deea" }}>
                      <p>
                        <b>Base price/day:</b> {formatIndianCurrency(priceQuote.dailyRentInr)}
                      </p>
                      <p>
                        <b>Duration:</b> {priceQuote.rentalDays} day{priceQuote.rentalDays > 1 ? "s" : ""}
                      </p>
                      <p>
                        <b>Base total:</b> {formatIndianCurrency(priceQuote.basePriceInr)}
                      </p>
                      <p>
                        <b>Weekend surcharge:</b> {priceQuote.weekendSurchargeApplied ? "+10%" : "None"}
                      </p>
                      <p>
                        <b>Long booking discount:</b> {priceQuote.longBookingDiscountApplied ? "-5%" : "None"}
                      </p>
                      <p style={{ fontSize: "1.8rem", fontWeight: 800, color: "#ffffff" }}>
                        <b>Total price:</b> {formatIndianCurrency(priceQuote.totalPriceInr)}
                      </p>
                      <p style={{ fontSize: "1.2rem", color: "#a9b4c7" }}>
                        Estimated blockchain payment: {Number(priceQuote.totalPriceEth).toFixed(6)} ETH
                      </p>
                    </div>
                  ) : (
                    <p style={{ marginTop: "1rem", fontSize: "1.4rem", color: "#a9b4c7" }}>
                      {!selectedCarDetails
                        ? "Please select a valid car to see the live price breakdown."
                        : rentalDays === 0
                          ? `Car selected: ${selectedCarDetails.mark} ${selectedCarDetails.name}. Now choose pickup and drop dates.`
                          : "Unable to calculate quote for this selection."}
                    </p>
                  )}
                </div>

                <button onClick={openModal} type="submit">
                  Search
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <div className={`booking-modal ${modal ? "active-modal" : ""}`}>
        <div className="modal-content">
          <div className="booking-modal__title">
            <h2>Complete Reservation</h2>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close reservation form"
              style={{
                background: "transparent",
                border: "none",
                color: "rgba(255,255,255,0.92)",
                fontSize: "2.6rem",
                cursor: "pointer",
                lineHeight: 1,
              }}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div className="booking-modal__car-info">
            <div className="dates-div">
              <div className="booking-modal__car-info__dates">
                <h5>Location & Date</h5>
                <span>
                  <i className="fa-solid fa-location-dot"></i>
                  <div>
                    <h6>Pick-Up Date</h6>
                    <p>{formatIndianDate(pickTime)}</p>
                  </div>
                </span>
              </div>

              <div className="booking-modal__car-info__dates">
                <span>
                  <i className="fa-solid fa-location-dot"></i>
                  <div>
                    <h6>Drop-Off Date</h6>
                    <p>{formatIndianDate(dropTime)}</p>
                  </div>
                </span>
              </div>

              <div className="booking-modal__car-info__dates">
                <span>
                  <i className="fa-solid fa-calendar-days"></i>
                  <div>
                    <h6>Pick-Up City</h6>
                    <p>{pickUp}</p>
                  </div>
                </span>
              </div>

              <div className="booking-modal__car-info__dates">
                <span>
                  <i className="fa-solid fa-calendar-days"></i>
                  <div>
                    <h6>Drop-Off City</h6>
                    <p>{dropOff}</p>
                  </div>
                </span>
              </div>
            </div>
            <div className="booking-modal__car-info__model">
              <h5>
                <span>Car -</span> {carType}
              </h5>
              {imgUrl && <img src={imgUrl} alt="car_img" />}
            </div>
          </div>

          <div className="booking-modal__person-info">
            <h4>Personal Information</h4>
            <form className="info-form">
            <div className="info-form__2col">
              <span>
                <label>
                  First Name <b>*</b>
                </label>
                <input
                  name="name"
                  value={name}
                  onChange={handlePersonalChange}
                  type="text"
                  placeholder="Enter your first name"
                ></input>
                {hasPersonalFieldError("name") && <p className="error-modal">This field is required.</p>}
              </span>

              <span>
                <label>
                  Last Name <b>*</b>
                </label>
                <input
                  name="lastName"
                  value={lastName}
                  onChange={handlePersonalChange}
                  type="text"
                  placeholder="Enter your last name"
                ></input>
                {hasPersonalFieldError("lastName") && <p className="error-modal">This field is required.</p>}
              </span>

              <span>
                <label>
                  Phone Number <b>*</b>
                </label>
                <input
                  name="phone"
                  value={phone}
                  onChange={handlePersonalChange}
                  type="tel"
                  placeholder="Enter your phone number"
                ></input>
                {hasPersonalFieldError("phone") && <p className="error-modal">This field is required.</p>}
              </span>

              <span>
                <label>
                  License Number <b>*</b>
                </label>
                <input
                  name="license"
                  value={license}
                  onChange={handlePersonalChange}
                  type="text"
                  placeholder="MH12AB1234"
                ></input>
                {hasPersonalFieldError("license") && <p className="error-modal">This field is required.</p>}
              </span>
            </div>

            <div className="info-form__1col">
              <span>
                <label>
                  Email <b>*</b>
                </label>
                <input
                  name="email"
                  value={email}
                  onChange={handlePersonalChange}
                  type="email"
                  placeholder="Enter your email address"
                ></input>
                {hasPersonalFieldError("email") && <p className="error-modal">This field is required.</p>}
              </span>

              <span>
                <label>
                  Address <b>*</b>
                </label>
                <input
                  name="address"
                  value={address}
                  onChange={handlePersonalChange}
                  type="text"
                  placeholder="Enter your street address"
                ></input>
                {hasPersonalFieldError("address") && <p className="error-modal">This field is required.</p>}
              </span>
            </div>

            <div className="info-form__2col">
              <span>
                <label>
                  City <b>*</b>
                </label>
                <input
                  name="city"
                  value={city}
                  onChange={handlePersonalChange}
                  type="text"
                  placeholder="Enter your city"
                ></input>
                {hasPersonalFieldError("city") && <p className="error-modal">This field is required.</p>}
              </span>

              <span>
                <label>
                  Zip Code <b>*</b>
                </label>
                <input
                  name="zipcode"
                  value={zipcode}
                  onChange={handlePersonalChange}
                  type="text"
                  placeholder="Enter your zip code"
                ></input>
                {hasPersonalFieldError("zipcode") && <p className="error-modal">This field is required.</p>}
              </span>
            </div>

            <span className="info-form__checkbox">
              <input
                id="newsletter-opt-in"
                type="checkbox"
                checked={newsletterOptIn}
                onChange={(e) => setNewsletterOptIn(e.target.checked)}
              ></input>
              <p>Please send me latest news and updates</p>
            </span>

            <div className="reserve-button">
              <button type="button" onClick={handleAutoFill} disabled={isSubmitting} className="reserve-button__quick">
                Auto Fill
              </button>
              <button onClick={confirmBooking} disabled={isSubmitting}>
                {isSubmitting ? <CircularProgress size={18} color="inherit" /> : "Submit"}
              </button>
            </div>

            {(emailStatus === "sending" || emailStatus === "success" || emailStatus === "error") && (
              <p
                style={{
                  marginTop: "1.2rem",
                  color:
                    emailStatus === "success"
                      ? "#86efac"
                      : emailStatus === "error"
                        ? "#fca5a5"
                        : "#cbd5e1",
                  fontSize: "1.5rem",
                  fontWeight: 500,
                }}
              >
                {emailFeedback}
              </p>
            )}
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default BookCar;
