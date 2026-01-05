import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import Swal from "sweetalert2";

const BASE_URL = process.env.REACT_APP_BASE_URL;

const validationSchema = Yup.object({
  firstname: Yup.string().required("Firstname is required").max(100, "Limit exceeded"),
  lastname: Yup.string().required("Lastname is required").max(100, "Limit exceeded"),
  email: Yup.string().required("Email is required").max(100, "Limit exceeded"),
  message: Yup.string().required("Message is required").max(200, "Limit exceeded"),
});

function ContactForm() {
  const [loading, setLoading] = useState(false);

  const initialValues = {
    firstname: "",
    lastname: "",
    email: "",
    message: "",
  };

  const { values, errors, handleChange, handleSubmit, touched } = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      setLoading(true);
      try {
        await axios.post(`${BASE_URL}/api/contactus/`, values);
        setLoading(false);
        resetForm();
        Swal.fire({
          icon: "success",
          text: "Thank you! We have received your feedback.",
          customClass: { confirmButton: "custom-green-button" },
        });
      } catch (error) {
        setLoading(false);
        Swal.fire({
          icon: "error",
          text: error?.response?.data?.detail || "Something went wrong. Please try again later.",
          customClass: { confirmButton: "custom-red-button" },
        });
      }
    },
  });

  return (
    <>
      <div className="w-full min-h-[100vh] py-5">
      <div className="flex flex-wrap justify-between items-center w-full px-4 md:px-12">
          <Link
            to="/"
            className="flex items-center gap-1 text-[24px] font-extrabold mb-2"
          >
            <img src="/assets/logo/logo.svg" alt="" />
            <h1 className="text-[#175635]">MedTag</h1>
          </Link>
          <Link
            to="/login"
            className="w-[100px] h-[35px] rounded-md bg-primary text-white flex justify-center items-center"
          >
            Login
          </Link>
        </div>

        <div className="flex justify-center mt-8">
        <div className="w-full max-w-[90%] md:max-w-[600px]">
            <h2 className="text-3xl font-bold text-center text-[#19462F]">Contact Us</h2>
            <p className="text-center text-green-600 mt-2">
              Have something in mind you need help with? We’d love to hear your thoughts!
            </p>

            <form className="mt-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-green-700 font-semibold">First Name</label>
                  <input
                    type="text"
                    placeholder="Input your first name in here"
                    name="firstname"
                    value={values.firstname}
                    onChange={handleChange}
                    className="w-full h-[40px] px-3 rounded-[10px] bg-[#EFEFF4] border border-[#DEE4ED] outline-none hover:border-primary focus:border-primary"
                  />
                  {errors.firstname && touched.firstname && (
                    <p className="text-red-700 text-xs mt-1">{errors.firstname}</p>
                  )}
                </div>
                <div>
                  <label className="block text-green-700 font-semibold">Last Name</label>
                  <input
                    type="text"
                    placeholder="Input your last name in here"
                    name="lastname"
                    value={values.lastname}
                    onChange={handleChange}
                    className="w-full h-[40px] px-3 rounded-[10px] bg-[#EFEFF4] border border-[#DEE4ED] outline-none hover:border-primary focus:border-primary"
                  />
                  {errors.lastname && touched.lastname && (
                    <p className="text-red-700 text-xs mt-1">{errors.lastname}</p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-green-700 font-semibold">Email Address</label>
                <input
                  type="email"
                  placeholder="Input your email address in here"
                  name="email"
                  value={values.email}
                  onChange={handleChange}
                  className="w-full h-[40px] px-3 rounded-[10px] bg-[#EFEFF4] border border-[#DEE4ED] outline-none hover:border-primary focus:border-primary"
                />
                {errors.email && touched.email && (
                  <p className="text-red-700 text-xs mt-1">{errors.email}</p>
                )}
              </div>

              <div className="mt-4">
                <label className="block text-green-700 font-semibold">Messages</label>
                <textarea
                  placeholder="Write your messages in here"
                  rows="4"
                  name="message"
                  value={values.message}
                  onChange={handleChange}
                  className="w-full px-3 py-3 rounded-[10px] bg-[#EFEFF4] border border-[#DEE4ED] outline-none hover:border-primary focus:border-primary"
                ></textarea>
                {errors.message && touched.message && (
                  <p className="text-red-700 text-xs mt-1">{errors.message}</p>
                )}
              </div>

              <div className="mt-6 flex justify-center">
                <button type="submit" disabled={loading} className="px-6 py-3 bg-primary text-white font-semibold rounded-full shadow-md outline-none focus:ring-2">
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default ContactForm;
