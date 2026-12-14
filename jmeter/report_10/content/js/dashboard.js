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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.86, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.55, 500, 1500, "TG4 - POST /keranjang/tambah/{product}"], "isController": false}, {"data": [0.5151515151515151, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)"], "isController": false}, {"data": [1.0, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)-1"], "isController": false}, {"data": [0.5241935483870968, 500, 1500, "TG1 - POST /login"], "isController": false}, {"data": [0.5555555555555556, 500, 1500, "TG4 - GET /checkout"], "isController": false}, {"data": [0.5256410256410257, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)"], "isController": false}, {"data": [1.0, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)-0"], "isController": false}, {"data": [1.0, 500, 1500, "TG4 - POST /login (Pelanggan)-0"], "isController": false}, {"data": [0.5, 500, 1500, "TG4 - POST /checkout"], "isController": false}, {"data": [0.5256410256410257, 500, 1500, "TG3 - POST /login (Admin)"], "isController": false}, {"data": [1.0, 500, 1500, "TG4 - POST /login (Pelanggan)-1"], "isController": false}, {"data": [0.9920634920634921, 500, 1500, "TG1 - GET /login"], "isController": false}, {"data": [0.9871794871794872, 500, 1500, "TG3 - POST /login (Admin)-1"], "isController": false}, {"data": [0.9743589743589743, 500, 1500, "TG3 - POST /login (Admin)-0"], "isController": false}, {"data": [1.0, 500, 1500, "TG4 - GET /checkout-1"], "isController": false}, {"data": [1.0, 500, 1500, "TG4 - GET /checkout-0"], "isController": false}, {"data": [0.9871794871794872, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)-0"], "isController": false}, {"data": [0.55, 500, 1500, "TG4 - GET /katalog"], "isController": false}, {"data": [1.0, 500, 1500, "TG4 - POST /checkout-1"], "isController": false}, {"data": [1.0, 500, 1500, "TG4 - POST /checkout-0"], "isController": false}, {"data": [0.53, 500, 1500, "TG2 - POST /login (Admin)"], "isController": false}, {"data": [1.0, 500, 1500, "TG4 - GET /katalog-0"], "isController": false}, {"data": [1.0, 500, 1500, "TG4 - POST /keranjang/tambah/{product}-0"], "isController": false}, {"data": [0.9852941176470589, 500, 1500, "TG2 - GET /login"], "isController": false}, {"data": [1.0, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)-1"], "isController": false}, {"data": [1.0, 500, 1500, "TG4 - GET /katalog-1"], "isController": false}, {"data": [1.0, 500, 1500, "TG4 - POST /keranjang/tambah/{product}-1"], "isController": false}, {"data": [0.5, 500, 1500, "TG4 - POST /login (Pelanggan)"], "isController": false}, {"data": [0.995, 500, 1500, "TG2 - POST /login (Admin)-1"], "isController": false}, {"data": [0.9871794871794872, 500, 1500, "TG3 - GET /login"], "isController": false}, {"data": [0.975, 500, 1500, "TG2 - POST /login (Admin)-0"], "isController": false}, {"data": [1.0, 500, 1500, "TG1 - POST /login-1"], "isController": false}, {"data": [0.9, 500, 1500, "TG4 - GET /login"], "isController": false}, {"data": [1.0, 500, 1500, "TG1 - POST /login-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1375, 0, 0.0, 552.992000000001, 181, 1056, 461.0, 916.0, 934.0, 964.2, 11.500020909128926, 166.14910038472797, 22.4467993350897], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["TG4 - POST /keranjang/tambah/{product}", 10, 0, 0.0, 794.8, 425, 938, 849.5, 936.2, 938.0, 938.0, 0.08827995338818462, 1.8041353364790425, 0.298203475361065], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)", 99, 0, 0.0, 857.3131313131314, 453, 942, 878.0, 930.0, 934.0, 942.0, 0.8645004671795454, 17.900393950788967, 2.864766393854188], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)-1", 99, 0, 0.0, 435.55555555555543, 223, 497, 453.0, 474.0, 477.0, 497.0, 0.8680022796019464, 15.726607708452061, 1.5495196944456622], "isController": false}, {"data": ["TG1 - POST /login", 62, 0, 0.0, 867.1451612903226, 469, 976, 899.5, 946.9, 955.85, 976.0, 0.5352025137253548, 11.13356614013242, 1.9185705156287767], "isController": false}, {"data": ["TG4 - GET /checkout", 9, 0, 0.0, 824.6666666666666, 445, 928, 877.0, 928.0, 928.0, 928.0, 0.09045317038362195, 1.8511983317671534, 0.2915878080432969], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)", 39, 0, 0.0, 854.0000000000002, 379, 1018, 883.0, 930.0, 933.0, 1018.0, 0.3392749954328366, 6.970709598546337, 1.078125815564893], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)-0", 99, 0, 0.0, 421.3636363636362, 203, 468, 438.0, 459.0, 462.0, 468.0, 0.8680631669399458, 2.2464525316316957, 1.3269440175980078], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)-0", 10, 0, 0.0, 446.2, 390, 474, 447.0, 473.9, 474.0, 474.0, 0.08852534480621803, 0.24154278651227845, 0.14684487371859564], "isController": false}, {"data": ["TG4 - POST /checkout", 9, 0, 0.0, 877.6666666666666, 811, 930, 877.0, 930.0, 930.0, 930.0, 0.08982932428386066, 1.8357990911019064, 0.3008931467711348], "isController": false}, {"data": ["TG3 - POST /login (Admin)", 39, 0, 0.0, 867.2051282051283, 403, 1056, 917.0, 962.0, 988.0, 1056.0, 0.3402606920378998, 7.070377934748469, 1.2125110012170863], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)-1", 10, 0, 0.0, 454.40000000000003, 426, 479, 454.0, 478.3, 479.0, 479.0, 0.08850732398105943, 1.5996661614373588, 0.1704457450103996], "isController": false}, {"data": ["TG1 - GET /login", 63, 0, 0.0, 433.90476190476187, 198, 502, 449.0, 476.6, 486.4, 502.0, 0.5325893989348213, 9.548641381879278, 0.06189271335277707], "isController": false}, {"data": ["TG3 - POST /login (Admin)-1", 39, 0, 0.0, 429.82051282051276, 190, 502, 447.0, 482.0, 485.0, 502.0, 0.3414343745622636, 6.169825846582154, 0.650859276509315], "isController": false}, {"data": ["TG3 - POST /login (Admin)-0", 39, 0, 0.0, 436.87179487179486, 201, 601, 453.0, 491.0, 508.0, 601.0, 0.3416796621751853, 0.9256048660878555, 0.5662406120227437], "isController": false}, {"data": ["TG4 - GET /checkout-1", 9, 0, 0.0, 417.1111111111111, 211, 462, 446.0, 462.0, 462.0, 462.0, 0.0908036119658982, 1.6379233560762751, 0.14755586944458457], "isController": false}, {"data": ["TG4 - GET /checkout-0", 9, 0, 0.0, 407.22222222222223, 234, 465, 423.0, 465.0, 465.0, 465.0, 0.09084852522560717, 0.22055608760826115, 0.14523343339288958], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)-0", 39, 0, 0.0, 416.3076923076925, 190, 534, 436.0, 461.0, 465.0, 534.0, 0.3406916914905698, 0.8444096806670569, 0.5117029506957973], "isController": false}, {"data": ["TG4 - GET /katalog", 10, 0, 0.0, 809.6999999999999, 408, 935, 882.0, 933.9, 935.0, 935.0, 0.08758868354208636, 1.7925742587807656, 0.27268820618376105], "isController": false}, {"data": ["TG4 - POST /checkout-1", 9, 0, 0.0, 441.33333333333337, 402, 471, 446.0, 471.0, 471.0, 471.0, 0.09021290244978149, 1.6272680870604628, 0.14395301035443647], "isController": false}, {"data": ["TG4 - POST /checkout-0", 9, 0, 0.0, 436.00000000000006, 408, 459, 437.0, 459.0, 459.0, 459.0, 0.09022556390977443, 0.21640037593984962, 0.15824718045112782], "isController": false}, {"data": ["TG2 - POST /login (Admin)", 100, 0, 0.0, 871.25, 396, 1011, 912.0, 955.9, 977.75, 1010.8299999999999, 0.8639234218278892, 17.951721259427565, 3.078570865478484], "isController": false}, {"data": ["TG4 - GET /katalog-0", 10, 0, 0.0, 393.40000000000003, 205, 457, 434.0, 456.1, 457.0, 457.0, 0.08795461541844408, 0.21353044329126172, 0.13090120497823124], "isController": false}, {"data": ["TG4 - POST /keranjang/tambah/{product}-0", 10, 0, 0.0, 395.30000000000007, 211, 465, 428.0, 463.9, 465.0, 465.0, 0.08861477385509713, 0.2125369966680845, 0.15793160379448462], "isController": false}, {"data": ["TG2 - GET /login", 102, 0, 0.0, 439.2549019607843, 196, 593, 446.0, 474.7, 483.85, 592.0699999999999, 0.8547080166584269, 15.32381296663287, 0.0993264199046414], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)-1", 39, 0, 0.0, 437.3846153846155, 189, 484, 455.0, 477.0, 483.0, 484.0, 0.3408614179834988, 6.158473724719445, 0.5712091731051602], "isController": false}, {"data": ["TG4 - GET /katalog-1", 10, 0, 0.0, 415.79999999999995, 202, 485, 442.0, 484.4, 485.0, 485.0, 0.08793527963418923, 1.586184130979599, 0.1428948294055575], "isController": false}, {"data": ["TG4 - POST /keranjang/tambah/{product}-1", 10, 0, 0.0, 398.9, 214, 476, 422.5, 475.7, 476.0, 476.0, 0.08860927739134287, 1.5983417604448185, 0.14139410083735768], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)", 10, 0, 0.0, 901.1, 845, 952, 898.5, 950.8, 952.0, 952.0, 0.08816009873931059, 1.8339366790090803, 0.3160160726880014], "isController": false}, {"data": ["TG2 - POST /login (Admin)-1", 100, 0, 0.0, 429.5200000000001, 181, 501, 451.5, 476.0, 483.0, 500.99, 0.8674606823445726, 15.675285611429663, 1.653596925719342], "isController": false}, {"data": ["TG3 - GET /login", 39, 0, 0.0, 439.05128205128204, 243, 611, 448.0, 474.0, 478.0, 611.0, 0.3420272569413993, 6.132107822448389, 0.0397473081797134], "isController": false}, {"data": ["TG2 - POST /login (Admin)-0", 100, 0, 0.0, 441.34999999999997, 203, 576, 460.0, 485.0, 507.39999999999986, 575.96, 0.8673779165582445, 2.349713223176338, 1.437441723046231], "isController": false}, {"data": ["TG1 - POST /login-1", 62, 0, 0.0, 435.0483870967742, 209, 484, 452.0, 477.4, 482.85, 484.0, 0.5372244558436157, 9.709802329019652, 1.0345767841050881], "isController": false}, {"data": ["TG4 - GET /login", 10, 0, 0.0, 472.90000000000003, 415, 598, 462.0, 588.7, 598.0, 598.0, 0.08877998544008238, 1.5917106959906957, 0.010317205339228324], "isController": false}, {"data": ["TG1 - POST /login-0", 62, 0, 0.0, 431.62903225806446, 218, 498, 446.0, 476.0, 481.0, 498.0, 0.5373175720178874, 1.4660793908378686, 0.8913963784145664], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1375, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
