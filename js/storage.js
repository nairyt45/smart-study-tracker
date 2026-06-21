function saveStudyData(data){

    localStorage.setItem(
        "studyData",
        JSON.stringify(data)
    );

}

function getStudyData(){

    return JSON.parse(
        localStorage.getItem("studyData")
    ) || [];

}