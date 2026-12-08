-- Web GIS: Government offices and public service centres, Aabpara Market, G-6, Islamabad
-- Run inside database "aabpara_webgis"

CREATE EXTENSION IF NOT EXISTS postgis;

DROP TABLE IF EXISTS gov_offices;

CREATE TABLE gov_offices (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(150) NOT NULL,
    category    VARCHAR(60)  NOT NULL,
    address     VARCHAR(200),
    timings     VARCHAR(60),
    phone       VARCHAR(30),
    services    TEXT,
    geom        GEOMETRY(Point, 4326) NOT NULL
);

INSERT INTO gov_offices (name, category, address, timings, phone, services, geom) VALUES
('Aabpara Post Office', 'Postal Service', 'Aabpara Market, G-6/1', '8:00 - 16:00', '051-9201101', 'Mail, parcels, money orders, utility bill payment', ST_SetSRID(ST_MakePoint(73.0812, 33.7072), 4326)),
('NADRA Registration Centre Aabpara', 'Identity Services', 'Main Aabpara Road, G-6', '9:00 - 17:00', '051-111786100', 'CNIC, B-Form, family registration certificate', ST_SetSRID(ST_MakePoint(73.0825, 33.7068), 4326)),
('Aabpara Police Station', 'Law Enforcement', 'Khayaban-e-Suharwardy, G-6', '24 Hours', '051-9201201', 'FIR registration, complaints, character certificate', ST_SetSRID(ST_MakePoint(73.0840, 33.7055), 4326)),
('Excise & Taxation Office G-6', 'Revenue', 'Street 5, G-6/1', '9:00 - 16:00', '051-9201302', 'Vehicle registration, token tax, property tax', ST_SetSRID(ST_MakePoint(73.0798, 33.7081), 4326)),
('Passport Office Aabpara', 'Immigration', 'Aabpara Chowk, G-6', '8:30 - 15:30', '051-9201403', 'New passport, renewal, urgent processing', ST_SetSRID(ST_MakePoint(73.0832, 33.7090), 4326)),
('IESCO Sub-Division Office G-6', 'Utility Services', 'Street 9, G-6/2', '9:00 - 17:00', '051-9201504', 'Electricity complaints, new connections, bill correction', ST_SetSRID(ST_MakePoint(73.0805, 33.7047), 4326)),
('SNGPL Complaint Centre Aabpara', 'Utility Services', 'Aabpara Market, G-6/1', '9:00 - 17:00', '051-9201605', 'Gas complaints, meter change, new connections', ST_SetSRID(ST_MakePoint(73.0788, 33.7063), 4326)),
('CDA Facilitation Centre G-6', 'Municipal Services', 'Melody Road, G-6', '9:00 - 16:00', '051-9201706', 'Building approvals, property transfer, water connections', ST_SetSRID(ST_MakePoint(73.0815, 33.7098), 4326)),
('Islamabad Traffic Police Licensing Booth', 'Law Enforcement', 'Near Aabpara Chowk, G-6', '9:00 - 15:00', '051-9201807', 'Learner permit, driving licence renewal', ST_SetSRID(ST_MakePoint(73.0850, 33.7077), 4326)),
('FBR Tax Facilitation Centre', 'Revenue', 'Street 3, G-6/1', '9:00 - 16:00', '051-9201908', 'NTN registration, return filing help', ST_SetSRID(ST_MakePoint(73.0830, 33.7105), 4326)),
('Pakistan Bait-ul-Mal Office', 'Social Welfare', 'Street 12, G-6/2', '9:00 - 15:00', '051-9202009', 'Financial aid, medical assistance applications', ST_SetSRID(ST_MakePoint(73.0822, 33.7040), 4326)),
('BISP Registration Desk', 'Social Welfare', 'Khayaban-e-Suharwardy, G-6', '9:00 - 15:00', '051-9202110', 'Income support registration and payments', ST_SetSRID(ST_MakePoint(73.0868, 33.7058), 4326)),
('Federal Directorate of Education Office', 'Education Administration', 'Street 1, G-6/3', '9:00 - 16:00', '051-9202211', 'School admissions, certificate verification', ST_SetSRID(ST_MakePoint(73.0795, 33.7110), 4326)),
('Polyclinic Public Help Desk', 'Health Services', 'Near Polyclinic, G-6/2', '8:00 - 14:00', '051-9202312', 'Patient registration, medical certificates', ST_SetSRID(ST_MakePoint(73.0845, 33.7032), 4326)),
('ICT Administration Sub-Office', 'District Administration', 'Aabpara Road, G-6', '9:00 - 16:00', '051-9202413', 'Domicile, arms licence, document attestation', ST_SetSRID(ST_MakePoint(73.0870, 33.7086), 4326)),
('PTCL Customer Service Centre', 'Utility Services', 'Aabpara Market, G-6/1', '9:00 - 17:00', '051-9202514', 'Landline and broadband complaints, bill payment', ST_SetSRID(ST_MakePoint(73.0775, 33.7066), 4326)),
('Rescue 1122 Point Aabpara', 'Emergency Services', 'Aabpara Chowk, G-6', '24 Hours', '1122', 'Ambulance, rescue and first aid', ST_SetSRID(ST_MakePoint(73.0795, 33.7050), 4326)),
('Fire Brigade Station G-6', 'Emergency Services', 'Street 14, G-6/2', '24 Hours', '16', 'Fire fighting and emergency response', ST_SetSRID(ST_MakePoint(73.0868, 33.7037), 4326)),
('National Savings Centre Aabpara', 'Financial Services', 'Aabpara Market, G-6/1', '9:00 - 15:00', '051-9202815', 'Savings certificates, profit withdrawal', ST_SetSRID(ST_MakePoint(73.0852, 33.7095), 4326)),
('Estate Office (Federal Govt Housing)', 'Housing Services', 'Street 2, G-6/3', '9:00 - 16:00', '051-9202916', 'Government accommodation allotment', ST_SetSRID(ST_MakePoint(73.0820, 33.7115), 4326));

CREATE INDEX gov_offices_geom_idx ON gov_offices USING GIST (geom);

-- Check: should return 20
SELECT COUNT(*) AS total_points FROM gov_offices;
