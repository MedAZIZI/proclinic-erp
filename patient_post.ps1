# =========================
# CONFIG
# =========================

$uri = "http://localhost:8080/api/patients"

# 🔐 JWT TOKEN (remplace par le tien)
$token = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbjFAcHJvY2xpbmljLmNvbSIsInJvbGUiOiJBRE1JTiIsImlhdCI6MTc4MTA5MDUxNiwiZXhwIjoxNzgxMTc2OTE2fQ.D-Vn6FEBsS5Yl0c1QcGVU-yWaY7IrcgnbIYBScm-h48
"

$headers = @{
    Authorization = "Bearer $token"
    "Content-Type" = "application/json"
}

# =========================
# PATIENTS DATA
# =========================

$patients = @(
    @{firstName="Mohamed"; lastName="A"; sex="M"; phone="0600000001"; email="a1@test.com"; cin="AA111"; cityId=1; professionId=1; insuranceId=4},
    @{firstName="Sara"; lastName="B"; sex="F"; phone="0600000002"; email="a2@test.com"; cin="AA222"; cityId=2; professionId=2; insuranceId=5},
    @{firstName="Youssef"; lastName="C"; sex="M"; phone="0600000003"; email="a3@test.com"; cin="AA333"; cityId=7; professionId=3; insuranceId=6},
    @{firstName="Imane"; lastName="D"; sex="F"; phone="0600000004"; email="a4@test.com"; cin="AA444"; cityId=8; professionId=5; insuranceId=7},
    @{firstName="Omar"; lastName="E"; sex="M"; phone="0600000005"; email="a5@test.com"; cin="AA555"; cityId=9; professionId=6; insuranceId=8},
    @{firstName="Aicha"; lastName="F"; sex="F"; phone="0600000006"; email="a6@test.com"; cin="AA666"; cityId=10; professionId=7; insuranceId=9},
    @{firstName="Hamza"; lastName="G"; sex="M"; phone="0600000007"; email="a7@test.com"; cin="AA777"; cityId=11; professionId=8; insuranceId=10},
    @{firstName="Khadija"; lastName="H"; sex="F"; phone="0600000008"; email="a8@test.com"; cin="AA888"; cityId=12; professionId=9; insuranceId=11},
    @{firstName="Anas"; lastName="I"; sex="M"; phone="0600000009"; email="a9@test.com"; cin="AA999"; cityId=13; professionId=10; insuranceId=12},
    @{firstName="Lina"; lastName="J"; sex="F"; phone="0600000010"; email="a10@test.com"; cin="AA101"; cityId=14; professionId=11; insuranceId=13},
    @{firstName="Adil"; lastName="K"; sex="M"; phone="0600000011"; email="a11@test.com"; cin="AA102"; cityId=15; professionId=12; insuranceId=14},
    @{firstName="Salma"; lastName="L"; sex="F"; phone="0600000012"; email="a12@test.com"; cin="AA103"; cityId=16; professionId=13; insuranceId=15},
    @{firstName="Yassine"; lastName="M"; sex="M"; phone="0600000013"; email="a13@test.com"; cin="AA104"; cityId=17; professionId=14; insuranceId=4},
    @{firstName="Hajar"; lastName="N"; sex="F"; phone="0600000014"; email="a14@test.com"; cin="AA105"; cityId=18; professionId=15; insuranceId=5},
    @{firstName="Mehdi"; lastName="O"; sex="M"; phone="0600000015"; email="a15@test.com"; cin="AA106"; cityId=19; professionId=16; insuranceId=6},
    @{firstName="Nour"; lastName="P"; sex="F"; phone="0600000016"; email="a16@test.com"; cin="AA107"; cityId=20; professionId=17; insuranceId=7},
    @{firstName="Zakaria"; lastName="Q"; sex="M"; phone="0600000017"; email="a17@test.com"; cin="AA108"; cityId=21; professionId=18; insuranceId=8},
    @{firstName="Kawtar"; lastName="R"; sex="F"; phone="0600000018"; email="a18@test.com"; cin="AA109"; cityId=22; professionId=19; insuranceId=9},
    @{firstName="Ayoub"; lastName="S"; sex="M"; phone="0600000019"; email="a19@test.com"; cin="AA110"; cityId=23; professionId=20; insuranceId=10},
    @{firstName="Fatima"; lastName="T"; sex="F"; phone="0600000020"; email="a20@test.com"; cin="AA1110"; cityId=24; professionId=21; insuranceId=11}
)

# =========================
# CREATE PATIENTS
# =========================

foreach ($p in $patients) {

    $body = @{
        firstName = $p.firstName
        lastName = $p.lastName
        sex = $p.sex
        phone = $p.phone
        email = $p.email
        cin = $p.cin
        dateOfBirth = "1995-01-01"
        address = "Test Address"
        cityId = $p.cityId
        professionId = $p.professionId
        insuranceId = $p.insuranceId
    } | ConvertTo-Json -Depth 3

    Write-Host "Creating patient: $($p.firstName) $($p.lastName)"

    try {
        $response = Invoke-RestMethod -Uri $uri `
            -Method POST `
            -Headers $headers `
            -Body $body

        Write-Host "SUCCESS -> Patient ID: $($response.id)"
    }
    catch {
        Write-Host "ERROR -> $($p.firstName) $($p.lastName)"
        Write-Host $_.Exception.Message
    }

    Start-Sleep -Milliseconds 200
}

Write-Host "DONE V 20 patients created"
