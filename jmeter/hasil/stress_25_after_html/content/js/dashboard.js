/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.5633977216443784, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.43333333333333335, 500, 1500, "POST Checkout"], "isController": false}, {"data": [0.5833333333333334, 500, 1500, "POST Checkout-0"], "isController": false}, {"data": [0.5666666666666667, 500, 1500, "POST Checkout-1"], "isController": false}, {"data": [0.62, 500, 1500, "GET Login"], "isController": false}, {"data": [0.75, 500, 1500, "GET Katalog"], "isController": false}, {"data": [0.5, 500, 1500, "POST Login-0"], "isController": false}, {"data": [0.44, 500, 1500, "POST Login-1"], "isController": false}, {"data": [0.609375, 500, 1500, "POST Tambah Keranjang-1"], "isController": false}, {"data": [0.5911111111111111, 500, 1500, "GET Order Items"], "isController": false}, {"data": [0.75, 500, 1500, "POST Login-2"], "isController": false}, {"data": [0.640625, 500, 1500, "POST Tambah Keranjang-0"], "isController": false}, {"data": [0.0, 500, 1500, "Checkout"], "isController": true}, {"data": [0.12, 500, 1500, "POST Login"], "isController": false}, {"data": [0.5304878048780488, 500, 1500, "GET Report"], "isController": false}, {"data": [0.5, 500, 1500, "POST Tambah Keranjang"], "isController": false}, {"data": [0.5978260869565217, 500, 1500, "Cari Order Items"], "isController": true}, {"data": [0.5386904761904762, 500, 1500, "Laporan Bulanan"], "isController": true}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1154, 0, 0.0, 750.1611785095323, 0, 13986, 617.5, 1053.5, 1386.75, 4123.350000000003, 9.639238550271887, 203.0913355571171, 9.02636133884346], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST Checkout", 30, 0, 0.0, 1322.0333333333335, 764, 1621, 1356.0, 1544.9, 1585.8, 1621.0, 0.29971227621483376, 9.271031450432584, 0.5493749438039481], "isController": false}, {"data": ["POST Checkout-0", 30, 0, 0.0, 679.4000000000001, 389, 912, 717.5, 773.8000000000001, 843.8, 912.0, 0.30160150398616653, 0.48451614007881855, 0.29924524223627463], "isController": false}, {"data": ["POST Checkout-1", 30, 0, 0.0, 642.3333333333334, 334, 1054, 645.5, 811.9000000000002, 954.4499999999998, 1054.0, 0.3019293284085305, 8.854568977013113, 0.25386831226537576], "isController": false}, {"data": ["GET Login", 25, 0, 0.0, 649.84, 422, 954, 680.0, 804.6000000000003, 926.9999999999999, 954.0, 0.8529512111907199, 14.681755906687139, 0.10328706073012624], "isController": false}, {"data": ["GET Katalog", 2, 0, 0.0, 506.0, 393, 619, 506.0, 619.0, 619.0, 619.0, 0.16662501041406313, 4.707970142880947, 0.13928809464300593], "isController": false}, {"data": ["POST Login-0", 25, 0, 0.0, 1055.6800000000003, 657, 1476, 1123.0, 1327.4, 1438.8, 1476.0, 0.860141063134354, 1.3691698563564425, 0.8664913233270256], "isController": false}, {"data": ["POST Login-1", 25, 0, 0.0, 1081.52, 414, 2418, 779.0, 2320.0000000000005, 2409.3, 2418.0, 0.8795693628399536, 15.444344698835451, 0.7369829231608205], "isController": false}, {"data": ["POST Tambah Keranjang-1", 32, 0, 0.0, 585.2187499999999, 372, 797, 607.5, 677.1, 720.2999999999997, 797.0, 0.2983460441179213, 8.469884676434392, 0.26105278860318115], "isController": false}, {"data": ["GET Order Items", 675, 0, 0.0, 580.9851851851851, 282, 898, 608.0, 680.8, 708.3999999999999, 801.6000000000001, 6.002507714333989, 122.82210227550621, 5.340121609138929], "isController": false}, {"data": ["POST Login-2", 2, 0, 0.0, 501.0, 374, 628, 501.0, 628.0, 628.0, 628.0, 0.16345210853220007, 4.618320172033344, 0.13663574697613598], "isController": false}, {"data": ["POST Tambah Keranjang-0", 32, 0, 0.0, 528.1874999999999, 317, 724, 572.5, 661.1, 692.1499999999999, 724.0, 0.29816257314300626, 0.4717116074922664, 0.31272129253475456], "isController": false}, {"data": ["Checkout", 32, 0, 0.0, 2484.656249999999, 1681, 3931, 2572.0, 2819.1, 3245.899999999998, 3931.0, 0.2897605853163823, 17.087562309844614, 1.055387141647651], "isController": true}, {"data": ["POST Login", 25, 0, 0.0, 2178.2, 1153, 3585, 1954.0, 3530.8, 3570.9, 3585.0, 0.8457088731774973, 18.107618039815975, 1.6171209004262372], "isController": false}, {"data": ["GET Report", 164, 0, 0.0, 1086.5365853658536, 300, 13986, 611.0, 781.0, 5258.25, 11907.299999999981, 1.4965278728316316, 45.8022845861051, 1.2714641107065618], "isController": false}, {"data": ["POST Tambah Keranjang", 32, 0, 0.0, 1113.90625, 697, 1404, 1213.5, 1325.7, 1360.4499999999998, 1404.0, 0.2967551677130377, 8.894205551060436, 0.570905937885434], "isController": false}, {"data": ["Cari Order Items", 690, 0, 0.0, 579.4115942028989, 0, 3598, 607.0, 682.0, 713.2499999999997, 832.6200000000006, 6.0243067681776905, 120.58840772497294, 5.24300390543148], "isController": true}, {"data": ["Laporan Bulanan", 168, 0, 0.0, 1073.5595238095236, 0, 13986, 611.0, 782.5999999999999, 5236.8499999999985, 11779.380000000006, 1.4947949105792329, 44.65997829822493, 1.2397538704511077], "isController": true}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1154, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
