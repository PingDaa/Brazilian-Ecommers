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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.3323734464989391, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.07407407407407407, 500, 1500, "POST Checkout"], "isController": false}, {"data": [0.5092592592592593, 500, 1500, "POST Checkout-0"], "isController": false}, {"data": [0.5030864197530864, 500, 1500, "POST Checkout-1"], "isController": false}, {"data": [0.525, 500, 1500, "GET Login"], "isController": false}, {"data": [0.5, 500, 1500, "GET Katalog"], "isController": false}, {"data": [0.45, 500, 1500, "POST Login-0"], "isController": false}, {"data": [0.325, 500, 1500, "POST Login-1"], "isController": false}, {"data": [0.5246913580246914, 500, 1500, "POST Tambah Keranjang-1"], "isController": false}, {"data": [0.75, 500, 1500, "POST Login-2"], "isController": false}, {"data": [0.5308641975308642, 500, 1500, "POST Tambah Keranjang-0"], "isController": false}, {"data": [0.0, 500, 1500, "GET Order Items"], "isController": false}, {"data": [0.006134969325153374, 500, 1500, "Checkout"], "isController": true}, {"data": [0.0, 500, 1500, "POST Login"], "isController": false}, {"data": [0.4920289855072464, 500, 1500, "GET Report"], "isController": false}, {"data": [0.23148148148148148, 500, 1500, "POST Tambah Keranjang"], "isController": false}, {"data": [0.4935064935064935, 500, 1500, "Laporan Bulanan"], "isController": true}, {"data": [0.0028653295128939827, 500, 1500, "Cari Order Items"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2114, 0, 0.0, 4713.778145695367, 0, 34731, 844.5, 24830.0, 26846.25, 29683.249999999996, 3.42807290087291, 80.41451459839736, 3.584519773850971], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST Checkout", 162, 0, 0.0, 1687.6728395061727, 1103, 2316, 1687.0, 1931.7000000000007, 2153.95, 2315.37, 0.27619599686295904, 8.54402279948938, 0.5062694200310295], "isController": false}, {"data": ["POST Checkout-0", 162, 0, 0.0, 861.092592592593, 461, 1214, 866.0, 1033.6000000000001, 1129.75, 1195.73, 0.27652648594579743, 0.4442313449172895, 0.2743661227743458], "isController": false}, {"data": ["POST Checkout-1", 162, 0, 0.0, 826.2592592592595, 492, 1182, 824.0, 1003.8000000000002, 1079.0, 1172.5500000000002, 0.2765231818600793, 8.109918111478954, 0.2325063081850862], "isController": false}, {"data": ["GET Login", 20, 0, 0.0, 685.1000000000001, 484, 1002, 652.0, 946.6000000000003, 999.75, 1002.0, 0.6800639260090449, 11.705865976401782, 0.08235149104015778], "isController": false}, {"data": ["GET Katalog", 2, 0, 0.0, 590.5, 542, 639, 590.5, 639.0, 639.0, 639.0, 0.12043839576056847, 3.4029727583403586, 0.10067897145610019], "isController": false}, {"data": ["POST Login-0", 20, 0, 0.0, 1162.45, 946, 1571, 1116.5, 1518.7, 1568.55, 1571.0, 0.6316919869871451, 1.0055253308486782, 0.6365653919648779], "isController": false}, {"data": ["POST Login-1", 20, 0, 0.0, 1510.0, 631, 3504, 883.5, 3215.2000000000003, 3490.6499999999996, 3504.0, 0.5846243788365975, 10.059507225591933, 0.48985128617363344], "isController": false}, {"data": ["POST Tambah Keranjang-1", 162, 0, 0.0, 764.5740740740739, 394, 1130, 780.5, 936.0, 1034.6, 1126.85, 0.277145741022702, 7.867948193954973, 0.24250252339486425], "isController": false}, {"data": ["POST Login-2", 2, 0, 0.0, 649.0, 484, 814, 649.0, 814.0, 814.0, 814.0, 0.1266704667806701, 3.5790591946925074, 0.1058885933244664], "isController": false}, {"data": ["POST Tambah Keranjang-0", 162, 0, 0.0, 717.179012345679, 360, 1114, 731.5, 848.0, 926.4, 1071.1600000000003, 0.27716091415197314, 0.4384905936376172, 0.29069416191329994], "isController": false}, {"data": ["GET Order Items", 348, 0, 0.0, 21683.494252873552, 7708, 32233, 25681.5, 28739.500000000004, 29755.75, 31667.549999999992, 0.5706180876095529, 11.694974246349602, 0.5076494900510768], "isController": false}, {"data": ["Checkout", 163, 0, 0.0, 3177.8895705521472, 0, 7144, 3177.0, 3604.3999999999996, 3884.5999999999995, 5222.719999999956, 0.27538109871990024, 16.66944260774919, 1.028214604447996], "isController": true}, {"data": ["POST Login", 20, 0, 0.0, 2738.4, 1597, 5026, 2151.5, 4688.1, 5010.099999999999, 5026.0, 0.5687473339968719, 12.298633451229916, 1.0972269124129106], "isController": false}, {"data": ["GET Report", 690, 0, 0.0, 1400.5043478260866, 335, 34731, 775.5, 876.8, 985.799999999997, 23079.00000000001, 1.1664232392080494, 35.672036030327845, 0.9910041192490262], "isController": false}, {"data": ["POST Tambah Keranjang", 162, 0, 0.0, 1482.2345679012349, 777, 2177, 1520.0, 1767.0, 1885.6999999999998, 2150.54, 0.27688426579522185, 8.298578033185947, 0.5326777379068233], "isController": false}, {"data": ["Laporan Bulanan", 693, 0, 0.0, 1398.0923520923518, 0, 34731, 775.0, 877.6, 1012.0999999999997, 23069.999999999985, 1.1675806818469003, 35.552855784094454, 0.9876931752129192], "isController": true}, {"data": ["Cari Order Items", 349, 0, 0.0, 21686.257879656143, 0, 32233, 25705.0, 28725.0, 29882.0, 31660.5, 0.5696684986378556, 11.64205797029889, 0.5053525272714512], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2114, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
