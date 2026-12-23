
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [screen, setScreen] = useState("login");
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [notificationError, setNotificationError] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    fetch("http://localhost:8080/api/events?userId=1")
        .then((response) => {
          if (!response.ok) throw new Error("予定の取得に失敗しました");
          return response.json();
        })
        .then((data) => setEvents(data))
        .catch((error) => console.error(error))
        .finally(() => setLoading(false));
    fetch("http://localhost:8080/api/notifications?userId=1")
        .then((response) => {
          if (!response.ok) {
            throw new Error("お知らせの取得に失敗しました");
          }
          return response.json();
        })
        .then((data) => {
          setNotifications(data);
          setNotificationError(false);
        })
        .catch((error) => {
          console.error(error);
          setNotificationError(true);
        });
  }, []);

  const getEventDate = (event) => {
    const value =
        event.startDatetime ??
        event.startDateTime ??
        event.start_datetime;

    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  };

  const getEventsForDate = (date) => {
    return events.filter((event) => {
      const eventDate = getEventDate(event);
      return eventDate &&
          eventDate.getFullYear() === date.getFullYear() &&
          eventDate.getMonth() === date.getMonth() &&
          eventDate.getDate() === date.getDate();
    });
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const totalDays =
      Math.ceil((firstDay.getDay() + lastDay.getDate()) / 7) * 7;

  const calendarDays = Array.from({length: totalDays}, (_, index) =>
      new Date(year, month, index - firstDay.getDay() + 1)
  );

  const changeMonth = (amount) => {
    setCurrentDate(new Date(year, month + amount, 1));
  };

  const goToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const formatDate = (date) =>
      `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;

  const openScreen = async (name) => {
    if (name === "notifications") {
      try {
        const response = await fetch(
            "http://localhost:8080/api/notifications?userId=1"
        );

        if (!response.ok) {
          throw new Error("お知らせの取得に失敗しました");
        }

        const data = await response.json();
        setNotifications(data);
        setNotificationError(false);

      } catch (error) {
        console.error(error);
        setNotificationError(true);
      }
    }

    setScreen(name);
  };
  const backToCalendar = () => setScreen("calendar");

  const openEventDetail = (event) => {
    setSelectedEvent(event);
    setScreen("detail");
  };


  const saveEvent = async () => {
    const eventId = selectedEvent?.eventId;

    const title = document.getElementById("edit-title").value;
    const date = document.getElementById("edit-date").value;
    const start = document.getElementById("edit-start").value;
    const end = document.getElementById("edit-end").value;
    const description = document.getElementById("edit-description").value;

    if (!title || !date || !start || !end) {
      alert("必須項目を入力してください。");
      return;
    }

    const updatedEvent = {
      title: title,
      startDatetime: `${date}T${start}:00`,
      endDatetime: `${date}T${end}:00`,
      description: description,
      sourceType: selectedEvent.sourceType ?? "MANUAL"
    };

    try {
      const response = await fetch(
          `http://localhost:8080/api/events/${eventId}?userId=1`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedEvent)
          }
      );

      if (!response.ok) {
        throw new Error("予定の更新に失敗しました");
      }

      const refreshed = await fetch(
          "http://localhost:8080/api/events?userId=1"
      );

      if (!refreshed.ok) {
        throw new Error("予定一覧の再取得に失敗しました");
      }

      const data = await refreshed.json();
      setEvents(data);

      const savedEvent = data.find(
          (event) => event.eventId === eventId
      );

      setSelectedEvent(savedEvent);
      alert("予定を更新しました。");

    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };


  const deleteEvent = async () => {
    const eventId = selectedEvent?.eventId;

    if (!eventId) {
      alert("削除する予定が選択されていません。");
      return;
    }

    if (!window.confirm("この予定を削除しますか？")) {
      return;
    }

    try {
      const response = await fetch(
          `http://localhost:8080/api/events/${eventId}?userId=1`,
          {
            method: "DELETE",
          }
      );

      if (!response.ok) {
        throw new Error("予定の削除に失敗しました");
      }

      const refreshed = await fetch(
          "http://localhost:8080/api/events?userId=1"
      );

      if (!refreshed.ok) {
        throw new Error("予定一覧の再取得に失敗しました");
      }

      const data = await refreshed.json();
      setEvents(data);
      setSelectedEvent(null);
      setScreen("calendar");

      alert("予定を削除しました。");
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  // ファイルをバックエンドにアップロード
  const uploadFile = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("userId", "1");

    try {
      const response = await fetch("http://localhost:8080/api/upload", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        throw new Error("ファイルのアップロードに失敗しました");
      }

      alert("ファイルをアップロードしました。");
      openScreen("processing");

    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  // AI解析結果の予定をデータベースに登録
  const saveAiResults = async () => {
    const analyzedEvents = [
      {
        title: "学校行事",
        startDatetime: "2026-12-23T10:00:00",
        endDatetime: "2026-12-23T11:00:00",
        description: "",
        sourceType: "AI"
      },
      {
        title: "保護者会",
        startDatetime: "2026-12-24T14:00:00",
        endDatetime: "2026-12-24T15:00:00",
        description: "",
        sourceType: "AI"
      }
    ];

    try {
      for (const event of analyzedEvents) {
        const response = await fetch(
            "http://localhost:8080/api/events?userId=1",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify(event)
            }
        );

        if (!response.ok) {
          throw new Error("予定の登録に失敗しました");
        }
      }

      const refreshed = await fetch(
          "http://localhost:8080/api/events?userId=1"
      );

      if (!refreshed.ok) {
        throw new Error("予定一覧の取得に失敗しました");
      }

      const data = await refreshed.json();
      setEvents(data);
      setScreen("calendar");

      alert("予定を登録しました。");

    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };


  // ② カレンダー画面
  if (screen === "calendar") {
    const selectedEvents =
        selectedDate.getFullYear() === year &&
        selectedDate.getMonth() === month
            ? getEventsForDate(selectedDate)
            : [];

    return (
        <div className="app">
          <header className="header">
            <h1>AI予定管理アプリ</h1>
          </header>

          <main className="main">
            <section className="calendar-section">
              <div className="month-title">
                {year}年 {month + 1}月
              </div>

              <div className="calendar-controls">
                <button onClick={() => changeMonth(-1)}>前月</button>
                <button className="today-button" onClick={goToday}>今日</button>
                <button onClick={() => changeMonth(1)}>翌月</button>
              </div>

              <div className="navigation-buttons">
                <button onClick={() => openScreen("upload")}>予定取り込み</button>
                <button onClick={() => openScreen("events")}>予定一覧</button>
              </div>

              <div className="calendar-grid">
                {["日", "月", "火", "水", "木", "金", "土"].map((day) => (
                    <div className="weekday" key={day}>{day}</div>
                ))}

                {calendarDays.map((date, index) => {
                  const isCurrentMonth = date.getMonth() === month;
                  const isSelected =
                      date.toDateString() === selectedDate.toDateString();
                  const dayEvents = getEventsForDate(date);

                  return (
                      <button
                          key={index}
                          className={`calendar-day
                      ${isCurrentMonth ? "" : "other-month"}
                      ${isSelected ? "selected" : ""}`}
                          onClick={() => setSelectedDate(date)}
                      >
                        <span className="day-number">{date.getDate()}</span>
                        {dayEvents.map((event, eventIndex) => (
                            <span className="calendar-event"
                                  key={event.eventId ?? event.id ?? eventIndex}>
                        {event.title}
                      </span>
                        ))}
                      </button>
                  );
                })}
              </div>

              <section className="selected-events">
                <h2>{formatDate(selectedDate)}の予定</h2>
                {loading ? (
                    <p>読み込み中...</p>
                ) : selectedEvents.length === 0 ? (
                    <p>予定はありません</p>
                ) : (
                    selectedEvents.map((event, index) => (
                        <div
                            className="event-card"
                            key={event.eventId ?? event.id ?? index}
                            onClick={() => openEventDetail(event)}
                            style={{cursor: "pointer"}}
                        >
                          <strong>{event.title}</strong>
                          <p>
                            {getEventDate(event)?.toLocaleTimeString("ja-JP", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                    ))
                )}
              </section>

              <div className="bottom-buttons">
                <button onClick={() => openScreen("notifications")}>お知らせ</button>
                <button onClick={() => openScreen("login")}>ログアウト</button>
              </div>
            </section>
          </main>
        </div>
    );
  }

  // ③ 予定取り込み画面
  if (screen === "upload") {
    return (
        <div className="app">
          <header className="header"><h1>予定取り込み</h1></header>
          <main className="main">
            <section className="sub-screen">
              <h2>予定を取り込む</h2>
              <p>予定が記載された写真・画像・PDFを選択してください。</p>

              <div className="upload-options">
                <label className="upload-option">
                  <span>写真を撮影</span>
                  <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => setSelectedFile(e.target.files[0] || null)}
                  />
                </label>

                <label className="upload-option">
                  <span>画像を選択</span>
                  <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setSelectedFile(e.target.files[0] || null)}
                  />
                </label>

                <label className="upload-option">
                  <span>PDFを選択</span>
                  <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => setSelectedFile(e.target.files[0] || null)}
                  />
                </label>
              </div>

              <div className="file-note">
                {selectedFile ? (
                    <>
                      <p>選択したファイル：</p>
                      <strong>{selectedFile.name}</strong>
                      <p>{(selectedFile.size / 1024).toFixed(1)} KB</p>
                    </>
                ) : (
                    <p>選択したファイルをここに表示します。</p>
                )}
              </div>
              <button
                  className="primary-button"
                  disabled={!selectedFile}
                  onClick={uploadFile}
              >
                AI解析を開始する
              </button>
              <button className="secondary-button" onClick={backToCalendar}>
                キャンセル・戻る
              </button>
            </section>
          </main>
        </div>
    );
  }

  // ⑦ 予定一覧画面
  if (screen === "events") {
    return (
        <div className="app">
          <header className="header"><h1>予定一覧</h1></header>
          <main className="main">
            <section className="sub-screen">
              <h2>登録済みの予定</h2>

              {loading ? (
                  <p>読み込み中...</p>
              ) : events.length === 0 ? (
                  <p>予定はありません</p>
              ) : (
                  events.map((event, index) => (
                      <div
                          className="event-card"
                          key={event.eventId ?? event.id ?? index}
                          onClick={() => openEventDetail(event)}
                          style={{cursor: "pointer"}}
                      >
                        <strong>{event.title}</strong>
                        <p>
                          {getEventDate(event)
                              ? formatDate(getEventDate(event))
                              : "日付未設定"}
                        </p>
                        <p>
                          {getEventDate(event)?.toLocaleTimeString("ja-JP", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                  ))
              )}

              <button className="primary-button" onClick={backToCalendar}>
                カレンダーに戻る
              </button>
            </section>
          </main>
        </div>
    );
  }

  // ⑧ お知らせ画面
  if (screen === "notifications") {
    const latestNotifications = [...notifications]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);

    return (
        <div className="app">
          <header className="header">
            <h1>お知らせ</h1>
          </header>

          <main className="main">
            <section className="sub-screen notification-screen">
              <h2>AI予定管理アプリ</h2>
              <h3>お知らせ</h3>

              {notificationError ? (
                  <p>お知らせを取得できませんでした。</p>
              ) : latestNotifications.length === 0 ? (
                  <p>お知らせはありません。</p>
              ) : (
                  <div className="notification-list">
                    {latestNotifications.map((notification) => (
                        <div
                            className="notification-card"
                            key={notification.notificationId}
                        >
                          <p>{notification.message}</p>
                          <small>
                            {new Date(notification.createdAt).toLocaleString("ja-JP")}
                          </small>
                        </div>
                    ))}
                  </div>
              )}

              <button
                  className="primary-button"
                  onClick={backToCalendar}
              >
                カレンダーに戻る
              </button>
            </section>
          </main>
        </div>
    );
  }


// ④ AI解析中画面
  if (screen === "processing") {
    return (
        <div className="app">
          <header className="header">
            <h1>AI解析中</h1>
          </header>

          <main className="main">
            <section className="sub-screen processing-screen">
              <div className="processing-icon">📄</div>

              <h2>AI解析中です</h2>

              <p>
                資料から予定を抽出しています。
                <br/>
                しばらくお待ちください。
              </p>

              <div className="progress-track">
                <div className="progress-bar"></div>
              </div>

              <p className="processing-file">
                {selectedFile?.name}
              </p>

              <button
                  className="primary-button"
                  onClick={() => openScreen("result")}
              >
                解析結果画面へ（動作確認用）
              </button>
            </section>
          </main>
        </div>
    );
  }


  // ⑤ AI解析結果確認画面
  if (screen === "result") {
    return (
        <div className="app">
          <header className="header">
            <h1>AI解析結果確認</h1>
          </header>

          <main className="main">
            <section className="sub-screen result-screen">
              <h2>AI予定管理アプリ</h2>
              <h3>解析結果の確認</h3>
              <p>読み取った予定を確認してください。</p>

              <div className="result-card">
                <strong>学校行事</strong>
                <p>日付：2026年12月23日</p>
                <p>時間：10:00</p>
              </div>

              <div className="result-card">
                <strong>保護者会</strong>
                <p>日付：2026年12月24日</p>
                <p>時間：14:00</p>
              </div>

              <button
                  className="primary-button"
                  onClick={saveAiResults}
              >
                予定を登録する
              </button>

              <button
                  className="secondary-button"
                  onClick={() => openScreen("upload")}
              >
                戻る
              </button>
            </section>
          </main>
        </div>
    );
  }


  // ⑥ 予定詳細・編集画面
  if (screen === "detail" && selectedEvent) {
    const eventDate = getEventDate(selectedEvent);

    const endDate = selectedEvent.endDatetime
        ? new Date(selectedEvent.endDatetime)
        : null;

    const formatInputDate = (date) => {
      if (!date || Number.isNaN(date.getTime())) return "";

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");

      return `${year}-${month}-${day}`;
    };

    const formatInputTime = (date) => {
      if (!date || Number.isNaN(date.getTime())) return "";

      const hour = String(date.getHours()).padStart(2, "0");
      const minute = String(date.getMinutes()).padStart(2, "0");

      return `${hour}:${minute}`;
    };

    return (
        <div className="app">
          <header className="header">
            <h1>予定詳細・編集</h1>
          </header>

          <main className="main">
            <section className="sub-screen detail-screen">

              <h2>AI予定管理アプリ</h2>
              <h3>予定詳細・編集</h3>

              <label htmlFor="edit-title">予定名</label>
              <input
                  type="text"
                  id="edit-title"
                  defaultValue={selectedEvent.title ?? ""}
              />

              <label htmlFor="edit-date">日付</label>
              <input
                  type="date"
                  id="edit-date"
                  defaultValue={formatInputDate(eventDate)}
              />

              <label htmlFor="edit-start">開始時間</label>
              <input
                  type="text"
                  id="edit-start"
                  step="60"
                  defaultValue={formatInputTime(eventDate)}
                  placeholder="例：10:00"
              />

              <label htmlFor="edit-end">終了時間</label>
              <input
                  type="text"
                  id="edit-end"
                  step="60"
                  defaultValue={formatInputTime(endDate)}
                  placeholder="例：11:00"
              />

              <label htmlFor="edit-description">メモ</label>
              <textarea
                  id="edit-description"
                  defaultValue={selectedEvent.description ?? ""}
              />

              <button
                  className="primary-button"
                  onClick={saveEvent}
              >
                保存する
              </button>

              <button
                  className="delete-button"
                  onClick={deleteEvent}
              >
                削除する
              </button>

              <button
                  className="secondary-button"
                  onClick={backToCalendar}
              >
                戻る
              </button>

            </section>
          </main>
        </div>
    );
  }

  // ① ログイン画面
  if (screen === "login") {
    return (
        <div className="app">
          <header className="header">
            <h1>ログイン</h1>
          </header>

          <main className="main">
            <section className="sub-screen login-screen">
              <h2>AI予定管理アプリ</h2>
              <h3>ログイン</h3>

              <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setScreen("calendar");
                  }}
              >
                <label htmlFor="login-email">メールアドレス</label>
                <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <label htmlFor="login-password">パスワード</label>
                <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button type="submit" className="primary-button">
                  ログイン
                </button>
              </form>

              <button
                  className="register-link"
                  onClick={() => alert("新規登録画面は未実装です。")}
              >
                新規ユーザー登録はこちら
              </button>
            </section>
          </main>
        </div>
    );
  }

  return null;
}

export default App;
