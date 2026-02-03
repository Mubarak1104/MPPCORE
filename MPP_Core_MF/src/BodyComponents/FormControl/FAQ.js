/*Author: Mubarak R.
Date: 05/08/2025
Description:
- TMS Related FAQs functionality 
Ticket: MPPL- 277
*/
import React, { useState,useMemo  } from "react";
import { Formik, Form as FormikForm } from "formik";
import SearchIcon from "@mui/icons-material/Search";
import {
  Typography,
  IconButton,
  Popover,
  TextField,
  InputAdornment,
  Divider,
  Button,
} from "@mui/material";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";


const FAQ = ({ anchorEl, onClose, filtersaAllObject }) => {
  const open = Boolean(anchorEl);
  const [searchText, setSearchText] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newQuestionText, setNewQuestionText] = useState("");
  const [questions, setQuestions] = useState([
    {
      id: 1,
      question: "How to set up a new project?",
      answer:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry...",
    },
    {
      id: 2,
      question: "What are the different roles and permissions?",
      answer:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry...",
    },
    {
      id: 3,
      question: "How to create and manage requests?",
      answer:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry...",
    },
    {
      id: 4,
      question: "How to cancel my request?",
      answer:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry...",
    },
  ]);

  const filteredQuestions = questions.filter((q) =>
    q.question.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleSearchChange = (e, setFieldValue) => {
    setSearchText(e.target.value);
    setFieldValue("SearchBar", e.target.value);
  };

  //const initialValues = filtersaAllObject?.FormControls?.reduce((acc, control) => {
  //   const fieldName = control?.Properties?.Description?.replace(/\s+/g, "_") || "";
  //   acc[fieldName] = "";
  //   return acc;
  // }, {});
  const initialValues = useMemo(() => {
  return filtersaAllObject?.FormControls?.reduce((acc, control) => {
    const fieldName = control?.Properties?.Description?.replace(/\s+/g, "_") || "";
    acc[fieldName] = "";
    return acc;
  }, {});
}, [filtersaAllObject]);

console.log("filtersaAllObject",filtersaAllObject)
  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      disablePortal
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      PaperProps={{
        style: {
          borderRadius: "12px",
          boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
          width: "360px",
          overflow: "hidden",
          zIndex: 1302,
        },
      }}
    >
      <div>
        {/* Header */}
        <div
          style={{
            backgroundColor: "#f4f8fb",
            padding: "14px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #ddd",
          }}
        >
          <Typography variant="h6" sx={{ fontSize: 18, fontWeight: 600, color: "#333" }}>
            FAQs
          </Typography>
          <IconButton onClick={onClose}>
            <HighlightOffIcon sx={{ fontSize: 22, color: "#666" }} />
          </IconButton>
        </div>

        {/* Formik with SearchBar + Plus */}
        <Formik initialValues={initialValues} onSubmit={() => {}} enableReinitialize={true}>
          {({ setFieldValue }) => (
            <FormikForm>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "0 16px",
                  marginTop: "5px",
                }}
              >
                {filtersaAllObject?.FormControls?.length > 0 && filtersaAllObject.FormControls.map((control) => {
                  if (control.FormControlName === "SearchBar") {
                    return (
                      <TextField
                        key={control.ObjectId}
                        fullWidth
                        placeholder="Search"
                        name="SearchBar"
                        value={searchText}
                        onChange={(e) => handleSearchChange(e, setFieldValue)}
                        size="small"
                        InputProps={{
                          startAdornment: (
                            // <InputAdornment position="start">
                            //   <SearchIcon />
                            // </InputAdornment>
                            <InputAdornment position="start">
                            {SearchIcon ? <SearchIcon fontSize="small" /> : <span>🔍</span>}
                          </InputAdornment>

                          ),
                          sx: {
                            backgroundColor: "#fff",
                            borderRadius: "8px",
                          },
                        }}
                      />
                    );
                  }

                  // Plus Button
                  if (control.FormControlName === "tButton") {
                    return (
                      <IconButton
                        key={control.ObjectId}
                        onClick={() => setShowAdd(true)}
                        title={control.Properties.ToolTipText}
                        sx={{
                          backgroundColor: "#e0f3f3",
                          borderRadius: "8px",
                          width: "40px",
                          height: "40px",
                          "&:hover": {
                            backgroundColor: "rgb(150, 200, 200)",
                            transform: "scale(1.05)",
                            transition: "all 0.3s ease",
                          },
                        }}
                      >
                        <span style={{ fontSize: "22px", fontWeight: "bold", color: "#333" }}>
                          +
                        </span>
                      </IconButton>
                    );
                  }
                  return null;
                })}
              </div>

              {/* Show TextArea, Submit, Cancel */}
              {showAdd && (
                <div style={{ padding: "12px 16px" }}>
                  <TextField
                    fullWidth
                    multiline
                    minRows={3}
                    placeholder="Write your question here..."
                    value={newQuestionText}
                    onChange={(e) => setNewQuestionText(e.target.value)}
                  />
                  <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => {
                        if (newQuestionText.trim()) {
                          setQuestions([
                            ...questions,
                            {
                              id: questions.length + 1,
                              question: newQuestionText,
                              answer:
                                "Thank you! Your question has been received. (Demo text)",
                            },
                          ]);
                          setNewQuestionText("");
                          setShowAdd(false);
                        }
                      }}
                    >
                      Submit
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => {
                        setNewQuestionText("");
                        setShowAdd(false);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </FormikForm>
          )}
        </Formik>

        {/* FAQ List */}
        <div style={{ maxHeight: "400px", overflowY: "auto", padding: "0 16px 16px" }}>
          {filteredQuestions.length === 0 ? (
            <Typography sx={{ mt: 2, textAlign: "center", color: "#999" }}>
              No matching FAQs found.
            </Typography>
          ) : (
            filteredQuestions.map((q, index) => (
              <div key={q.id} style={{ marginTop: "16px" }}>
                <Typography sx={{ fontWeight: "bold", mb: 1 }}>
                  {index + 1}. {q.question}
                </Typography>
                <Typography sx={{ color: "#444", fontSize: "14px" }}>{q.answer}</Typography>
                {index < filteredQuestions.length - 1 && <Divider sx={{ mt: 2 }} />}
              </div>
            ))
          )}
        </div>
      </div>
    </Popover>
  );
};

export default FAQ;
