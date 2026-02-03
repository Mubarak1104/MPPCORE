import React, { useState} from "react";
import DataTable from "react-data-table-component";
import { Button } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { styled } from "@mui/material/styles";
import Tooltip, { tooltipClasses } from "@mui/material/Tooltip";
const BootstrapTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.common.black,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.black,
  },
}));


const DataTableComponent = ({
  columns,
  data,
  searchValue,
  onSearchChange,
  handleAddClick,
  showAddButton,
  highlightOnHover,
  pointerOnHover,
  subHeaderComponent,
  subHeader,
  customStyles,
  TMSC= false,
  onRowClicked,onChangePage
}) => {
  const [rowsPerPage, setRowsPerPage] = useState(10);
  console.log("DataTableLaya", onRowClicked);
  if (TMSC === true) return null;
  
  return (
    <div
      style={{
        border: "1px solid #ccc",
        borderRadius: "8px",
        padding: "16px",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        backgroundColor: "#fff",
        marginTop: "10px",
      }}
    >
      {/* {TMSC && */}
      <DataTable
        columns={columns}
        // columns={updatedColumns}
        data={data}
        onRowClicked={onRowClicked} 
        pagination
        fixedHeader
        subHeader={subHeader}                       
        subHeaderComponent={subHeaderComponent}     
        customStyles={customStyles}
        pointerOnHover={pointerOnHover}
        fixedHeaderScrollHeight="400px"
        highlightOnHover={highlightOnHover}
        paginationRowsPerPageOptions={[10, 25, 50, 100]}
        onChangePage={onChangePage}
        onChangeRowsPerPage={(count) => setRowsPerPage(count)}
                
        subHeaderAlign="left"
      />
      {/* } */}
    </div>
  );
};

export default DataTableComponent;
