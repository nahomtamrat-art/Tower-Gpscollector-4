// ==========================================
// GPS COLLECTOR - app.js
// ==========================================

// ---------- SUPABASE SETTINGS ----------

// IMPORTANT:
// Put your Supabase PROJECT URL here.
const SUPABASE_URL = "https://ysdxirekuysdoieuayze.supabase.co";

// Put your Supabase PUBLISHABLE KEY here.
// Do NOT put your secret/service_role key here.
const SUPABASE_KEY = "sb_publishable_HxiR2cF-CSB-vECBfMjLyg_Pym8if5I";

// Create Supabase connection
const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// ==========================================
// VARIABLES
// ==========================================

let editingId = null;

let currentGPS = {
    latitude: null,
    longitude: null,
    accuracy: null,
    elevation: null,
    dateTime: null
};


// ==========================================
// WHEN PAGE OPENS
// ==========================================

window.addEventListener("DOMContentLoaded", function () {

    // Load saved staff name
    const savedStaffName = localStorage.getItem("staffName");

    if (savedStaffName) {
        document.getElementById("staffName").value = savedStaffName;
    }

    // Load saved line information
    loadLineInformation();

    // Test connection
    checkConnection();

    // Load towers
    refreshRecords();
});


// ==========================================
// STAFF NAME
// ==========================================

document.getElementById("staffName").addEventListener("input", function () {

    localStorage.setItem(
        "staffName",
        this.value
    );

});


// ==========================================
// SAVE LINE INFORMATION LOCALLY
// ==========================================

const lineFields = [
    "lineName",
    "voltage",
    "lineType",
    "fromSubstation",
    "toSubstation",
    "circuitNo",
    "conductorType",
    "opgw",
    "towerSeries",
    "totalTowers",
    "region",
    "district",
    "lineRemark"
];


lineFields.forEach(function (fieldId) {

    const element = document.getElementById(fieldId);

    element.addEventListener("input", saveLineInformation);
    element.addEventListener("change", saveLineInformation);

});


function saveLineInformation() {

    const information = {};

    lineFields.forEach(function (fieldId) {

        information[fieldId] =
            document.getElementById(fieldId).value;

    });

    localStorage.setItem(
        "lineInformation",
        JSON.stringify(information)
    );
}


function loadLineInformation() {

    const saved =
        localStorage.getItem("lineInformation");

    if (!saved) {
        return;
    }

    try {

        const information = JSON.parse(saved);

        lineFields.forEach(function (fieldId) {

            if (information[fieldId] !== undefined) {

                document.getElementById(fieldId).value =
                    information[fieldId];

            }

        });

    } catch (error) {

        console.error(
            "Could not load line information:",
            error
        );

    }
}


// ==========================================
// CHECK SUPABASE CONNECTION
// ==========================================

async function checkConnection() {

    const status =
        document.getElementById("connectionStatus");

    status.textContent = "Checking...";

    try {

        const { error } = await db
            .from("towers")
            .select("id")
            .limit(1);

        if (error) {

            console.error(error);

            status.textContent =
                "Connection problem";

            return;
        }

        status.textContent =
            "Connected to shared database";

    } catch (error) {

        console.error(error);

        status.textContent =
            "Connection failed";
    }
}


// ==========================================
// GET GPS
// ==========================================

function getGPS() {

    if (!navigator.geolocation) {

        alert(
            "GPS is not supported by this browser."
        );

        return;
    }

    document.getElementById("latitude").textContent =
        "Getting location...";

    document.getElementById("longitude").textContent =
        "Getting location...";

    document.getElementById("accuracy").textContent =
        "Getting location...";

    document.getElementById("elevation").textContent =
        "Getting location...";

    document.getElementById("dateTime").textContent =
        "Getting location...";


    navigator.geolocation.getCurrentPosition(

        function (position) {

            const coords = position.coords;

            currentGPS.latitude =
                coords.latitude;

            currentGPS.longitude =
                coords.longitude;

            currentGPS.accuracy =
                coords.accuracy;

            currentGPS.elevation =
                coords.altitude;

            currentGPS.dateTime =
                new Date().toISOString();


            document.getElementById("latitude").textContent =
                coords.latitude.toFixed(8);

            document.getElementById("longitude").textContent =
                coords.longitude.toFixed(8);

            document.getElementById("accuracy").textContent =
                coords.accuracy
                    ? coords.accuracy.toFixed(2) + " m"
                    : "Not available";

            document.getElementById("elevation").textContent =
                coords.altitude !== null
                    ? coords.altitude.toFixed(2) + " m"
                    : "Not available";

            document.getElementById("dateTime").textContent =
                new Date().toLocaleString();


            alert(
                "GPS location collected successfully."
            );

        },

        function (error) {

            console.error(error);

            document.getElementById("latitude").textContent =
                "GPS Error";

            document.getElementById("longitude").textContent =
                "GPS Error";

            alert(
                "Could not get GPS location.\n\n" +
                "Make sure location permission is allowed."
            );

        },

        {
            enableHighAccuracy: true,
            timeout: 30000,
            maximumAge: 0
        }

    );
}


// ==========================================
// SAVE TOWER
// ==========================================

async function saveTower() {

    const staffName =
        document.getElementById("staffName").value.trim();

    const lineName =
        document.getElementById("lineName").value.trim();

    const towerNo =
        document.getElementById("towerNo").value.trim();


    // Check required information

    if (!staffName) {

        alert("Please enter Staff Name.");

        return;
    }


    if (!lineName) {

        alert("Please enter Transmission Line Name.");

        return;
    }


    if (!towerNo) {

        alert("Please enter Tower No.");

        return;
    }


    if (
        currentGPS.latitude === null ||
        currentGPS.longitude === null
    ) {

        alert(
            "Please click 'Get Current GPS Location' first."
        );

        return;
    }


    // Build tower record

    const towerData = {

        staff_name: staffName,

        line_name:
            document.getElementById("lineName").value,

        voltage:
            document.getElementById("voltage").value,

        line_type:
            document.getElementById("lineType").value,

        from_substation:
            document.getElementById("fromSubstation").value,

        to_substation:
            document.getElementById("toSubstation").value,

        circuit_no:
            document.getElementById("circuitNo").value,

        conductor_type:
            document.getElementById("conductorType").value,

        opgw:
            document.getElementById("opgw").value,

        tower_series:
            document.getElementById("towerSeries").value,

        total_towers:
            document.getElementById("totalTowers").value,

        region:
            document.getElementById("region").value,

        district:
            document.getElementById("district").value,

        line_remark:
            document.getElementById("lineRemark").value,

        tower_no:
            towerNo,

        tower_type:
            document.getElementById("towerType").value,

        latitude:
            currentGPS.latitude,

        longitude:
            currentGPS.longitude,

        accuracy:
            currentGPS.accuracy,

        elevation:
            currentGPS.elevation,

        gps_datetime:
            currentGPS.dateTime,

        tower_condition:
            document.getElementById("towerCondition").value,

        tower_remark:
            document.getElementById("towerRemark").value
    };


    try {

        let result;


        // ==================================
        // EDIT EXISTING TOWER
        // ==================================

        if (editingId !== null) {

            result = await db
                .from("towers")
                .update(towerData)
                .eq("id", editingId);

        }

        // ==================================
        // CREATE NEW TOWER
        // ==================================

        else {

            result = await db
                .from("towers")
                .insert([towerData]);

        }


        if (result.error) {

            console.error(result.error);

            alert(
                "Error saving tower:\n\n" +
                result.error.message
            );

            return;
        }


        if (editingId !== null) {

            alert(
                "Tower updated successfully."
            );

        } else {

            alert(
                "Tower saved successfully."
            );

        }


        // Clear editing mode

        editingId = null;

        clearTowerForm();

        await refreshRecords();


    } catch (error) {

        console.error(error);

        alert(
            "Unexpected error while saving tower."
        );

    }
}


// ==========================================
// REFRESH RECORDS
// ==========================================

async function refreshRecords() {

    const records =
        document.getElementById("records");

    records.innerHTML =
        "<p>Loading shared towers...</p>";


    try {

        const { data, error } = await db
            .from("towers")
            .select("*")
            .order("tower_no", {
                ascending: true
            });


        if (error) {

            console.error(error);

            records.innerHTML =
                "<p>Could not load towers.</p>";

            return;
        }


        if (!data || data.length === 0) {

            records.innerHTML =
                "<p>No towers have been saved yet.</p>";

            return;
        }


        records.innerHTML = "";


        data.forEach(function (tower) {

            const div =
                document.createElement("div");

            div.className = "record";


            div.innerHTML = `

                <strong>
                    Tower ${escapeHTML(tower.tower_no)}
                </strong>

                <br>

                <span class="small">
                    Staff:
                    ${escapeHTML(tower.staff_name || "")}
                </span>

                <br>

                <span class="small">
                    Line:
                    ${escapeHTML(tower.line_name || "")}
                </span>

                <br>

                <span class="small">
                    GPS:
                    ${tower.latitude ?? ""}
                    ,
                    ${tower.longitude ?? ""}
                </span>

                <br>

                <span class="small">
                    Accuracy:
                    ${tower.accuracy ?? ""}
                    m
                </span>

                <br>

                <span class="small">
                    Tower Type:
                    ${escapeHTML(tower.tower_type || "")}
                </span>

                <br>

                <span class="small">
                    Condition:
                    ${escapeHTML(tower.tower_condition || "")}
                </span>

                <br>

                <span class="small">
                    Date:
                    ${tower.gps_datetime
                        ? new Date(tower.gps_datetime)
                            .toLocaleString()
                        : ""}
                </span>

                <br>

                <button
                    class="edit-button"
                    onclick="editTower('${tower.id}')">
                    ✏️ Edit
                </button>

                <button
                    class="clear-button"
                    onclick="deleteTower('${tower.id}')">
                    🗑️ Delete
                </button>

            `;


            records.appendChild(div);

        });


    } catch (error) {

        console.error(error);

        records.innerHTML =
            "<p>Error loading records.</p>";
    }
}


// ==========================================
// EDIT TOWER
// ==========================================

async function editTower(id) {

    try {

        const { data, error } = await db
            .from("towers")
            .select("*")
            .eq("id", id)
            .single();


        if (error) {

            console.error(error);

            alert(
                "Could not load tower."
            );

            return;
        }


        editingId = id;


        // Fill form

        document.getElementById("staffName").value =
            data.staff_name || "";

        document.getElementById("lineName").value =
            data.line_name || "";

        document.getElementById("voltage").value =
            data.voltage || "";

        document.getElementById("lineType").value =
            data.line_type || "";

        document.getElementById("fromSubstation").value =
            data.from_substation || "";

        document.getElementById("toSubstation").value =
            data.to_substation || "";

        document.getElementById("circuitNo").value =
            data.circuit_no || "";

        document.getElementById("conductorType").value =
            data.conductor_type || "";

        document.getElementById("opgw").value =
            data.opgw || "";

        document.getElementById("towerSeries").value =
            data.tower_series || "";

        document.getElementById("totalTowers").value =
            data.total_towers || "";

        document.getElementById("region").value =
            data.region || "";

        document.getElementById("district").value =
            data.district || "";

        document.getElementById("lineRemark").value =
            data.line_remark || "";

        document.getElementById("towerNo").value =
            data.tower_no || "";

        document.getElementById("towerType").value =
            data.tower_type || "";

        document.getElementById("towerCondition").value =
            data.tower_condition || "";

        document.getElementById("towerRemark").value =
            data.tower_remark || "";


        // GPS

        currentGPS.latitude =
            data.latitude;

        currentGPS.longitude =
            data.longitude;

        currentGPS.accuracy =
            data.accuracy;

        currentGPS.elevation =
            data.elevation;

        currentGPS.dateTime =
            data.gps_datetime;


        document.getElementById("latitude").textContent =
            data.latitude ?? "Not collected";

        document.getElementById("longitude").textContent =
            data.longitude ?? "Not collected";

        document.getElementById("accuracy").textContent =
            data.accuracy !== null
                ? data.accuracy + " m"
                : "Not collected";

        document.getElementById("elevation").textContent =
            data.elevation !== null
                ? data.elevation + " m"
                : "Not available";

        document.getElementById("dateTime").textContent =
            data.gps_datetime
                ? new Date(data.gps_datetime)
                    .toLocaleString()
                : "Not collected";


        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });


        alert(
            "Tower loaded for editing.\n\n" +
            "Change the information and press Save Tower."
        );


    } catch (error) {

        console.error(error);

        alert(
            "Error loading tower."
        );

    }
}


// ==========================================
// DELETE TOWER
// ==========================================

async function deleteTower(id) {

    const answer =
        confirm(
            "Are you sure you want to delete this tower?"
        );


    if (!answer) {
        return;
    }


    try {

        const { error } = await db
            .from("towers")
            .delete()
            .eq("id", id);


        if (error) {

            console.error(error);

            alert(
                "Could not delete tower:\n\n" +
                error.message
            );

            return;
        }


        alert(
            "Tower deleted successfully."
        );


        await refreshRecords();


    } catch (error) {

        console.error(error);

        alert(
            "Error deleting tower."
        );

    }
}


// ==========================================
// CANCEL EDIT
// ==========================================

function cancelEdit() {

    editingId = null;

    clearTowerForm();

    alert(
        "Edit cancelled."
    );
}


// ==========================================
// CLEAR TOWER FORM
// ==========================================

function clearTowerForm() {

    document.getElementById("towerNo").value = "";

    document.getElementById("towerType").value = "";

    document.getElementById("towerCondition").value = "";

    document.getElementById("towerRemark").value = "";


    currentGPS = {

        latitude: null,
        longitude: null,
        accuracy: null,
        elevation: null,
        dateTime: null

    };


    document.getElementById("latitude").textContent =
        "Not collected";

    document.getElementById("longitude").textContent =
        "Not collected";

    document.getElementById("accuracy").textContent =
        "Not collected";

    document.getElementById("elevation").textContent =
        "Not available";

    document.getElementById("dateTime").textContent =
        "Not collected";
}


// ==========================================
// EXPORT CSV
// ==========================================

async function exportCSV() {

    try {

        const { data, error } = await db
            .from("towers")
            .select("*")
            .order("tower_no", {
                ascending: true
            });


        if (error) {

            console.error(error);

            alert(
                "Could not export data."
            );

            return;
        }


        if (!data || data.length === 0) {

            alert(
                "There are no towers to export."
            );

            return;
        }


        const headers = [

            "Staff Name",
            "Line Name",
            "Voltage",
            "Line Type",
            "From Substation",
            "To Substation",
            "Circuit No",
            "Conductor Type",
            "OPGW",
            "Tower Series",
            "Total Towers",
            "Region",
            "District",
            "Line Remark",
            "Tower No",
            "Tower Type",
            "Latitude",
            "Longitude",
            "Accuracy",
            "Elevation",
            "GPS Date Time",
            "Tower Condition",
            "Tower Remark"

        ];


        const rows = data.map(function (tower) {

            return [

                tower.staff_name,
                tower.line_name,
                tower.voltage,
                tower.line_type,
                tower.from_substation,
                tower.to_substation,
                tower.circuit_no,
                tower.conductor_type,
                tower.opgw,
                tower.tower_series,
                tower.total_towers,
                tower.region,
                tower.district,
                tower.line_remark,
                tower.tower_no,
                tower.tower_type,
                tower.latitude,
                tower.longitude,
                tower.accuracy,
                tower.elevation,
                tower.gps_datetime,
                tower.tower_condition,
                tower.tower_remark

            ];

        });


        const csv = [

            headers,
            ...rows

        ].map(function (row) {

            return row.map(function (value) {

                return `"${String(
                    value ?? ""
                ).replace(/"/g, '""')}"`;

            }).join(",");

        }).join("\n");


        const blob =
            new Blob(
                [csv],
                {
                    type: "text/csv;charset=utf-8;"
                }
            );


        const url =
            URL.createObjectURL(blob);


        const link =
            document.createElement("a");

        link.href = url;

        link.download =
            "Tower_GPS_Data.csv";

        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);

        URL.revokeObjectURL(url);


    } catch (error) {

        console.error(error);

        alert(
            "Error exporting CSV."
        );

    }
}


// ==========================================
// SECURITY / DISPLAY HELPER
// ==========================================

function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}