import styled, { css } from "styled-components";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { Api } from "../utils/apis/Api";
import { ChampionsForm, ListForm } from "../types/List";
import Header from "../components/containers/Header";
import Footer from "../components/containers/Footer";
import Preference from "../utils/meta/Preference";
import SynergyColor from "../utils/meta/SynergyColor";
import ChampionColor, { isGradientColor } from "../utils/meta/ChampionColor";
import getEffectivePrice from "../utils/meta/EffectivePrice";
import isBoardOnlyUnit, {
  isHiddenInstrument,
} from "../utils/meta/IsBoardOnlyUnit";
import Tooltip from "../components/common/Tooltip";
import ItemImage from "../utils/meta/ItemImage";
import ChampionStar from "../utils/meta/ChampionStar";
import chessImg from "../assets/icon/chess.svg";
import blackImg from "../assets/icon/heart_black.svg";
import redImg from "../assets/icon/heart_red.svg";
import likeImg from "../assets/icon/like.svg";
import likeClickImg from "../assets/icon/like_click.svg";
import dislikeImg from "../assets/icon/dislike.svg";
import dislikeClickImg from "../assets/icon/dislike_click.svg";
import lineImg from "../assets/icon/line.svg";
import moneyImg from "../assets/icon/money.svg";
import Chat from "../components/Chat";
import DetailInfo from "../components/DetailInfo";
import getCookie from "../utils/cookies/getCookie";
import useMetaDetail from "../hooks/useMetaDetail";

const BOARD_LEVELS = [5, 6, 7, 8, 9, 10];

const Body = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

const Main = styled.main`
  position: relative;
  flex: 1;
  background-color: #f4f4f4;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 19px;
  padding: 25px 0 90px;
  > small {
    position: absolute;
    top: 55px;
    left: 50%;
    transform: translate(125%);
    font-size: 11px;
    font-weight: 400;
    color: #5661ff;
  }
`;

const SynergyBox = styled.ul`
  display: flex;
  gap: 4px;
  width: 1195px;
  height: 30px;
  padding-left: 26px;
  font-size: 12px;
  font-weight: 400;
`;
const Synergy = styled.li`
  display: flex;
  position: relative;
  padding: 6px;
  align-items: center;
  justify-content: center;
  border-radius: 5px;
  background: #fff;
  cursor: pointer;
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.1);
  > p {
    padding-left: 2.5px;
    padding-right: 2px;
  }
`;
const SynergyColors = styled.div<{ color: string }>`
  background: url(${props => props.color});
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  width: 20px;
  height: 20px;
`;
const SynergyImg = styled.img`
  width: 12px;
  height: 12px;
  margin-top: 3.5px;
  margin-left: 3.5px;
`;

const Contents = styled.div`
  display: flex;
  gap: 16px;
`;
const ChessBox = styled.div`
  width: 845px;
  height: 492px;
  background: #fff;
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.1);
`;
const Top = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding-left: 36px;
  padding-right: 28px;
  height: 66px;
`;
const Title = styled.h1`
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 22px;
  font-weight: 600;
  cursor: pointer;
  min-width: 0;
  flex: 1;
  > img {
    flex-shrink: 0;
  }
  > span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font: inherit;
  }
`;
const LevelControls = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 4px;
`;
const LevelButton = styled.button`
  min-width: 53px;
  height: 29px;
  padding: 0 7px;
  border: 1px solid #d9dce7;
  border-radius: 5px;
  background: #fff;
  color: #4b4d5c;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;

  &[aria-pressed="true"] {
    border-color: #5b55ff;
    background: #5b55ff;
    color: #fff;
  }
  &:hover:not(:disabled) {
    border-color: #5b55ff;
  }
  &:focus-visible {
    outline: 2px solid #5b55ff;
    outline-offset: 2px;
  }
  &:disabled {
    cursor: not-allowed;
  }
  &:disabled:not([aria-pressed="true"]) {
    border-color: #e5e7ee;
    background: #f5f5f7;
    color: #a6a8b3;
  }
`;
const TeamCodeButton = styled.button`
  flex-shrink: 0;
  width: 90px;
  height: 38px;
  border-radius: 5px;
  background: #5b55ff;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: #4a44e6;
  }
  &:focus-visible {
    outline: 2px solid #5b55ff;
    outline-offset: 2px;
  }
  &:disabled {
    background: #b5b3f5;
    cursor: not-allowed;
  }
`;

// 보드 id/레벨/코드/비활성 여부가 바뀌면 key로 다시 만들어져 이전 요청의 pending 상태가 남지 않습니다.
function TeamCodeCopy({ code, disabled }: { code: string; disabled: boolean }) {
  const [pending, setPending] = useState(false);

  const handleCopy = async () => {
    if (disabled || pending) return;
    setPending(true);
    let copied = false;
    try {
      await navigator.clipboard.writeText(code);
      copied = true;
    } catch {
      copied = false;
    } finally {
      setPending(false);
    }
    Swal.fire({
      icon: copied ? "success" : "error",
      title: copied ? "복사 성공" : "복사 실패",
      toast: true,
      timer: 1500,
      showConfirmButton: false,
      showCloseButton: false,
      position: "top",
    });
  };

  return (
    <TeamCodeButton
      type="button"
      disabled={disabled || pending}
      onClick={handleCopy}
    >
      팀 코드 복사
    </TeamCodeButton>
  );
}
const LoadError = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 1195px;
  padding: 12px 16px;
  background: #fff;
  color: #a32b36;
  font-size: 14px;
  > button {
    padding: 6px 10px;
    border-radius: 5px;
    background: #eeeefa;
    color: #5144b8;
    font-size: 13px;
    cursor: pointer;
  }
`;
const Line = styled.div`
  width: 819px;
  height: 1px;
  margin-left: 11px;
  background: #cecece;
`;
const ChampionContents = styled.div`
  padding: 20px 35px;
  display: grid;
  grid-template-columns: repeat(7, 91px); // 고정된 칸 너비
  grid-template-rows: repeat(4, 91px); // 고정된 칸 높이
  column-gap: 10px; // 한 줄 내 칸 사이 간격
  row-gap: 8px; // 줄과 줄 사이 간격
  &[aria-busy="true"] {
    opacity: 0.6;
  }
`;
const ChessChampion = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 91px;
  height: 91px;
  border-radius: 7px;
  background: #dedede;
  // 2번째 줄 들여쓰기
  &:nth-child(n + 8):nth-child(-n + 14) {
    margin-left: 54px;
  }
  // 4번째 줄 들여쓰기
  &:nth-child(n + 22):nth-child(-n + 28) {
    margin-left: 54px;
  }
`;
const BaseImg = styled.img`
  object-fit: cover;
  border-radius: 7px;
`;
// 7코인: 밝은 하늘색 바탕 위에 연보라/분홍/연노랑이 은은하게 번지는 타원형 방사 그라데이션
const SOFT_GLOW_LAYERS = [
  "radial-gradient(ellipse 75% 60% at 20% 22%, rgba(201, 182, 245, 0.6) 0%, rgba(201, 182, 245, 0) 70%) 0 0 / 100% 100% no-repeat border-box",
  "radial-gradient(ellipse 65% 70% at 82% 38%, rgba(255, 196, 230, 0.55) 0%, rgba(255, 196, 230, 0) 72%) 0 0 / 100% 100% no-repeat border-box",
  "radial-gradient(ellipse 80% 55% at 55% 92%, rgba(255, 244, 184, 0.6) 0%, rgba(255, 244, 184, 0) 70%) 0 0 / 100% 100% no-repeat border-box",
].join(", ");
const SOFT_BASE_COLOR = "#7fd6fb";
const SOFT_GLOW = `${SOFT_GLOW_LAYERS}, ${SOFT_BASE_COLOR}`;

const ChampionImg = styled.div<{ $url: string; color: string }>`
  position: relative;
  overflow: hidden;
  border-radius: 7px;
  width: 91px;
  height: 91px;
  ${props =>
    isGradientColor(props.color)
      ? css`
          border: 3px solid transparent;
          background:
            url(${props.$url}) 0 0 / cover no-repeat padding-box,
            ${SOFT_GLOW};
        `
      : css`
          background: url(${props.$url});
          background-size: cover;
          border: 3px solid ${props.color};
        `}
`;
const StarBox = styled.div<{ color: string }>`
  width: 60px;
  height: 35px;
  transform: rotate(-45deg);
  background: ${props =>
    isGradientColor(props.color) ? SOFT_GLOW : props.color};
  position: absolute;
  top: -10px;
  left: -21px;
  > img {
    z-index: 5;
    position: absolute;
    top: 14px;
    left: 16px;
  }
`;
const ItemBox = styled.div`
  display: flex;
  gap: 2px;
  flex-direction: column;
  align-items: center;
  position: absolute;
  top: 3px;
  right: 3px;
`;
const ItemImg = styled.div<{ $url: string }>`
  position: relative;
  background: url(${props => props.$url});
  background-size: cover;
  width: 20px;
  height: 20px;
  border-radius: 8px;
  border: 1px solid #f6f6f6;
`;
const UnlockBadge = styled.span`
  position: absolute;
  bottom: 22px;
  left: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.85);
  color: #f1ca76;
  pointer-events: none;
  z-index: 4;
  > svg {
    width: 10px;
    height: 10px;
  }
`;
const TooltipUnlock = styled.div`
  padding-top: 4px;
  > h4 {
    font-size: 12px;
    color: #f1ca76;
  }
  > p {
    overflow-wrap: anywhere;
  }
`;
const ChampionName = styled.p`
  text-align: center;
  position: absolute;
  bottom: 7.5px;
  color: #fff;
  font-size: 12px;
  font-weight: 900;
  -webkit-text-stroke-width: 0.74px;
  -webkit-text-stroke-color: #000;
`;

const Comment = styled.div`
  width: 334px;
  height: 490px;
  background: #fff;
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.1);
`;
const CommentTitle = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  height: 66px;
  border-bottom: 1px solid #c9c9c9;
  padding: 14px 19px;
`;
const CommentHeading = styled.div`
  min-width: 0;
  > h4 {
    font-size: 13px;
    font-weight: 600;
    color: #000;
  }
`;
const LikeButton = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
  padding-top: 10px;
  font-size: 14px;
  font-weight: 500;
  color: #3d3d3d;
  font-family: "Roboto";
`;
const Buttons = styled.button`
  all: unset; /* 버튼의 기본 스타일 제거 */
  cursor: pointer;
`;
const TooltipImg = styled.img`
  filter: invert(1);
  width: 16px;
  height: 16px;
`;
const TooltipSynergy = styled.div`
  display: flex;
  align-items: stretch;
  gap: 4px;
  height: 18px;
  padding-bottom: 8px;
`;
const TooltipChampion = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  padding-bottom: 2px;
  h4 {
    font-size: 12px;
    color: #f1ca76;
  }
`;
const TooltipItem = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  padding-bottom: 2px;
  > img {
    width: 16px;
    height: 16px;
  }
`;

export default function Detail() {
  const { id } = useParams(); // URL에서 id 값 가져오기
  const [click, setClick] = useState(false); // 클릭
  const {
    data,
    isLoading,
    error,
    selectedLevel,
    availableLevels,
    recommendedLevel,
    selectLevel,
    retry,
  } = useMetaDetail(id);
  const [heart, setHeart] = useState(false); // 빈하트 false
  const [like, setLike] = useState(false); // 빈좋아요 false
  const [dislike, setDislike] = useState(false); // 빈좋아요 false
  const [comparison, setComparison] = useState<any>();
  const [synergyTooltip, setSynergyTooltip] = useState<any>(); // 시너지 툴팁 on/off
  const [championTooltip, setChampionTooltip] = useState<{
    slot: number;
    champion: ChampionsForm["champion"];
  } | null>(null); // 챔피언 툴팁 on/off (보드 칸 기준)
  const [itemTooltip, setItemTooltip] = useState<{
    slot: number;
    item: any;
  } | null>(null); // 아이템 툴팁 on/off (보드 칸 기준)

  const token = getCookie("token"); // 현재 토큰

  // 배치가 바뀌면 해당 배치의 선호도를 표시하고 이전 툴팁을 닫습니다.
  useEffect(() => {
    if (data) {
      setComparison(Preference(data.meta.like_count, data.meta.dislike_count));
    }
    setChampionTooltip(null);
    setItemTooltip(null);
    setSynergyTooltip(null);
  }, [data]);

  // 토큰이 있을때만 실행
  useEffect(() => {
    if (!token) return;
    const searchApi = async () => {
      const [responseHeart, responseReaction] = await Promise.all([
        // 즐겨찾기 정보
        Api({
          method: "GET",
          lastUrl: "user/checkfavorite/",
        }),
        // 선호도 정보
        Api({
          method: "GET",
          lastUrl: `meta/checkreaction/?meta_id=${id && parseInt(id, 10)}`,
        }),
      ]);
      // 즐겨찾기 정보를 받아서 처음 화면부터 사용자가 누른 즐겨찾기를 표출
      if (token && responseHeart.resultcode === "SUCCESS") {
        responseHeart.data?.forEach((heartid: ListForm) => {
          if (id && heartid?.meta?.id === parseInt(id, 10)) {
            setHeart(true);
          }
        });
      }
      // 선호도 정보를 받아서 처음 화면부터 사용자가 누른 선호도를 표출
      if (
        responseReaction.resultcode === "SUCCESS" &&
        responseReaction.data.length > 0
      ) {
        if (responseReaction.data[0]?.is_like) {
          setLike(true);
          setDislike(false);
        } else {
          setLike(false);
          setDislike(true);
        }
        setClick(true);
      } else {
        setLike(false);
        setDislike(false);
      }
    };

    searchApi();
  }, [token]);

  // 바뀐 좋아요, 싫어요에 따른 선호도 퍼센트
  useEffect(() => {
    let active = true;
    const changeApi = async () => {
      const response = await Api({
        bodyData: { data: id }, // 내 코드에선 search라는 이름이지만 DB에선 data라는 이름으로 받아서 변경해줌
        method: "POST",
        lastUrl: "meta/metasearch/",
      });
      const meta = response?.data?.[0]?.meta;
      if (active && meta) {
        setComparison(Preference(meta.like_count, meta.dislike_count));
      }
    };
    changeApi();
    return () => {
      active = false;
    };
  }, [id, like, dislike]);

  // 원본 값을 그대로 복사하고, 비어 있는지 확인할 때만 trim을 사용합니다.
  const rawTeamCode = data?.meta.team_code;
  const teamCode =
    typeof rawTeamCode === "string" && rawTeamCode.trim() ? rawTeamCode : "";
  const teamCodeDisabled = isLoading || !!error;

  const getLevelTitle = (level: number) => {
    if (!availableLevels.includes(level)) return "이 레벨의 배치가 없습니다.";
    if (level === recommendedLevel) return "추천 배치";
    return `${level}레벨 배치`;
  };

  // 챔피언
  const champions = [];
  for (let i = 1; i < 29; i += 1) {
    const locationChampion = data?.meta.champions.find(
      (champ: ChampionsForm) =>
        champ.location === i && !isHiddenInstrument(champ.champion?.name),
    ) as ChampionsForm | undefined;
    // 공백뿐인 unlock은 없는 것으로 취급합니다.
    const unlock = locationChampion?.champion.unlock?.trim()
      ? locationChampion.champion.unlock
      : "";

    champions.push(
      <ChessChampion key={i}>
        {locationChampion ? (
          <>
            <ChampionImg
              $url={locationChampion.champion.img.img_src}
              color={ChampionColor(
                locationChampion.champion.price,
                locationChampion.champion.name,
              )}
              onMouseEnter={() =>
                setChampionTooltip({
                  slot: i,
                  champion: locationChampion.champion,
                })
              }
              onMouseLeave={() => setChampionTooltip(null)}
            >
              <StarBox
                color={ChampionColor(
                  locationChampion.champion.price,
                  locationChampion.champion.name,
                )}
              >
                {ChampionStar(
                  locationChampion.star,
                  locationChampion.champion.name,
                )}
              </StarBox>
              {unlock && (
                <UnlockBadge role="img" aria-label="해금 조건 있음">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 1.5a5 5 0 0 0-5 5V10H5.5A1.5 1.5 0 0 0 4 11.5v10A1.5 1.5 0 0 0 5.5 23h13a1.5 1.5 0 0 0 1.5-1.5v-10a1.5 1.5 0 0 0-1.5-1.5H17V6.5a5 5 0 0 0-5-5Zm-3 5a3 3 0 0 1 6 0V10H9V6.5Z" />
                  </svg>
                </UnlockBadge>
              )}
            </ChampionImg>
            {locationChampion.item ? (
              <ItemBox>
                {locationChampion.item.map(item =>
                  item ? (
                    <ItemImg
                      $url={item.img.img_src}
                      onMouseEnter={
                        () => setItemTooltip({ slot: i, item }) // 같은 이름의 챔피언이 여러 칸에 있어도 호버한 칸만 표시
                      }
                      onMouseLeave={() => setItemTooltip(null)}
                    >
                      {/* 호버 시 아이템 툴팁 */}
                      {itemTooltip &&
                        itemTooltip.slot === i &&
                        itemTooltip.item.name === item.name && (
                          <Tooltip width="125px" $left="22px">
                            <h3>{itemTooltip.item.name}</h3>
                            {itemTooltip.item.item1 ? (
                              <>
                                <TooltipItem>
                                  <img
                                    src={ItemImage(itemTooltip.item.item1)}
                                    alt="아이템1"
                                  />
                                  <p>{itemTooltip.item.item1}</p>
                                </TooltipItem>
                                <TooltipItem>
                                  <img
                                    src={ItemImage(itemTooltip.item.item2)}
                                    alt="아이템2"
                                  />
                                  <p>{itemTooltip.item.item2}</p>
                                </TooltipItem>
                              </>
                            ) : (
                              "제작 불가 아이템"
                            )}
                          </Tooltip>
                        )}
                    </ItemImg>
                  ) : null,
                )}
              </ItemBox>
            ) : null}
            <ChampionName>{locationChampion.champion.name}</ChampionName>
            {/* 호버 시 챔피언 툴팁 */}
            {championTooltip &&
              championTooltip.slot === i &&
              championTooltip.champion.name !== "휘감는뿌리" &&
              championTooltip.champion.name !== "거대메크로봇" &&
              !isBoardOnlyUnit(championTooltip.champion.name) && (
                <Tooltip width={unlock ? "180px" : "140px"} $top="91px">
                  <TooltipChampion>
                    <h3>{championTooltip.champion.name}</h3>
                    <img src={moneyImg} alt="돈 이미지" />
                    <h4>
                      {getEffectivePrice(
                        championTooltip.champion.price,
                        championTooltip.champion.name,
                      )}
                    </h4>
                  </TooltipChampion>
                  {Array.isArray(championTooltip.champion.synergy) &&
                    (championTooltip.champion.synergy as string[]).map(
                      (synergy: string) => (
                        <TooltipChampion>
                          <TooltipImg
                            src={data?.synergys[0][synergy]?.img_src}
                            alt="시너지 이미지"
                          />
                          <p>{synergy}</p>
                        </TooltipChampion>
                      ),
                    )}
                  {unlock && (
                    <TooltipUnlock>
                      <h4>해금 조건</h4>
                      <p>{unlock}</p>
                    </TooltipUnlock>
                  )}
                </Tooltip>
              )}
          </>
        ) : (
          <BaseImg src={chessImg} alt="기본 이미지" />
        )}
      </ChessChampion>,
    );
  }

  const handleHeart = () => {
    if (token && id) {
      if (heart) {
        setHeart(false);
        Api({
          bodyData: { id: parseInt(id, 10) },
          method: "DELETE",
          lastUrl: "user/deletefavorite/",
        });
      } else {
        setHeart(true);
        Api({
          bodyData: { id: parseInt(id, 10) },
          method: "POST",
          lastUrl: "user/favorite/",
        });
      }
    }
  };

  const handleLike = () => {
    if (token && id) {
      if (like) {
        setLike(false);
        if (click) {
          Api({
            bodyData: { id: parseInt(id, 10) },
            method: "DELETE",
            lastUrl: "meta/deletereaction/",
          });
        } else {
          setDislike(true);
          setClick(true);
        }
      } else {
        setLike(true);
        Api({
          bodyData: { id: parseInt(id, 10), action: "like" },
          method: "POST",
          lastUrl: "meta/reaction/",
        });
        setDislike(false);
      }
    }
  };

  const handleDislike = () => {
    if (token && id) {
      if (dislike) {
        setDislike(false);
        if (click) {
          Api({
            bodyData: { id: parseInt(id, 10) },
            method: "DELETE",
            lastUrl: "meta/deletereaction/",
          });
        } else {
          setLike(true);
          setClick(true);
        }
      } else {
        setDislike(true);
        Api({
          bodyData: { id: parseInt(id, 10), action: "dislike" },
          method: "POST",
          lastUrl: "meta/reaction/",
        });
        setLike(false);
      }
    }
  };

  return (
    <Body>
      <header>
        <Header />
      </header>
      <Main>
        <SynergyBox>
          {/* 시너지 */}
          {data?.synergys &&
            Object.entries(data?.synergys[0]).map(([key, value]) => {
              const colors = SynergyColor(
                value.number,
                key,
                value.effect,
                value.sequence,
              );

              return colors ? (
                <Synergy
                  key={key}
                  onMouseEnter={() => setSynergyTooltip({ key, value })}
                  onMouseLeave={() => setSynergyTooltip(null)}
                >
                  <SynergyColors color={colors}>
                    <SynergyImg
                      src={value.img_src}
                      alt={`${key} 시너지 무늬`}
                    />
                  </SynergyColors>
                  <p>{value.number}</p>
                  {key}
                  {/* 호버 시 시너지 툴팁 */}
                  {synergyTooltip && synergyTooltip.key === key && (
                    <Tooltip width="328px" $top="30px">
                      <TooltipSynergy>
                        <TooltipImg
                          src={synergyTooltip.value.img_src}
                          alt="시너지 이미지"
                        />
                        <h3>{synergyTooltip.key}</h3>
                      </TooltipSynergy>
                      <p>
                        {synergyTooltip.value.effect.replace(
                          /(?=\(\d+\))/g,
                          "\n",
                        )}
                      </p>
                    </Tooltip>
                  )}
                </Synergy>
              ) : null;
            })}
        </SynergyBox>
        <Contents>
          <ChessBox>
            <Top>
              {/* 즐겨찾기 */}
              <Title>
                <img
                  src={heart ? redImg : blackImg}
                  alt="하트"
                  onClick={handleHeart}
                  onKeyDown={e => {
                    if (e.key === "Enter" || e.key === " ") {
                      handleHeart(); // Enter 키나 Space 키로 클릭을 대체
                    }
                  }}
                />
                <span title={data?.meta.title}>{data?.meta.title}</span>
              </Title>
              <LevelControls
                role="group"
                aria-label="배치 레벨 선택"
                aria-busy={isLoading}
              >
                {BOARD_LEVELS.map(level => (
                  <LevelButton
                    key={level}
                    type="button"
                    aria-pressed={selectedLevel === level}
                    disabled={isLoading || !availableLevels.includes(level)}
                    title={getLevelTitle(level)}
                    onClick={() => selectLevel(level)}
                  >
                    Level {level}
                  </LevelButton>
                ))}
              </LevelControls>
            </Top>
            <Line />
            {/* 챔피언 */}
            <ChampionContents aria-busy={isLoading}>
              {champions}
            </ChampionContents>
          </ChessBox>
          <Comment>
            <CommentTitle>
              <CommentHeading>
                <h4>덱이 마음에 드셨나요?</h4>
                <LikeButton>
                  <Buttons type="button" onClick={handleLike}>
                    <img src={like ? likeClickImg : likeImg} alt="좋아요" />
                  </Buttons>
                  <img src={lineImg} alt="실선" />
                  {comparison}%
                  <Buttons type="button" onClick={handleDislike}>
                    <img
                      src={dislike ? dislikeClickImg : dislikeImg}
                      alt="싫어요"
                    />
                  </Buttons>
                </LikeButton>
              </CommentHeading>
              {teamCode && (
                <TeamCodeCopy
                  key={`${id}:${selectedLevel}:${teamCode}:${teamCodeDisabled}`}
                  code={teamCode}
                  disabled={teamCodeDisabled}
                />
              )}
            </CommentTitle>
            <Chat metaid={id} />
          </Comment>
        </Contents>
        {error && (
          <LoadError role="alert">
            {error}
            <button type="button" onClick={retry} disabled={isLoading}>
              다시 시도
            </button>
          </LoadError>
        )}
        {data?.detail_info?.trim() && <DetailInfo text={data.detail_info} />}
        {!token && (
          <small>
            *로그인 시 즐겨찾기, 선호도, 채팅 기능을 이용할 수 있습니다!
          </small>
        )}
      </Main>
      <footer>
        <Footer />
      </footer>
    </Body>
  );
}
